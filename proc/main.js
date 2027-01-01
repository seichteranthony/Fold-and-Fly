// The processing layer's core, on the page's thread (Tony's call 2A): input, the clock, the logic, navigation, snapshots and saves.
// Each frame it records the physics steps due, the summaries' copy and the draw into one command buffer, and submits it once.
// Build 240: the lattice needs no job here any more: the GPU changes its solved form by itself as the paper and the pieces change (particle/frame.wgsl's airQ to airY). Build 226: the coarse
// correction's matrices no longer come from such a job. The GPU adds them up in each step (proc/blocks.js).
// Build 156: the plane starts small and grows (proc/grown.js: home's image; setGrow), on its props' pull (proc/keeper.js), and the spider builds it (proc/spider.js: her parts join the input log
// from each drawn frame's answer). The Super build button starts her power's run once it is charged (build 157's name: Tony, 2026-12-15; build 163: Tony's "speed build", a gear that spins when it is ready, and it starts full).
// Build 157: the page's plane is a stage of the growth's family (plant): the game's is the one hull (build 159), and the accept test plants the big daddy for its own flights (Tony, 2026-12-15: "We
// should start from a wee one prop plane.").
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.main = (function () {
  'use strict';
  const F = FBF, T = F.TIME, L = F.LAYOUT, KP = F.KEEP, TS = T.kmax * L.sum * 4; // TS: where a frame's answer keeps the GPU timestamps, after its kmax summaries
  const GAME = 'matchstick plane'; // (build 166: the plane of hulls, which grows from the one hull's own plane to three hulls; builds 159 to 165: 'one hull') // the game's plane (build 157: a stage of proc/grow.js). Build 159: the one hull (Tony, 2026-12-15: "You can start with 1 tail"; build 157 and 158: the one prop). Its middle is the start plane (proc/grown.js), and the spider builds the rest in flight
  const PULL_STEP = 0.02; // build 164: the auto trim solves again when the engine's pull moved this share of a prop's full pull from the last solve's. Claude's number
  const LEVER = { slow: 300, most: 20, tap: 8, tapMs: 350, idle: 0.02, snap: 0.05 }; // build 164, the throttle's feel (Tony, 2026-12-15: "If you move real slow it takes the whole screen to drag full power. If you flick it it pops right up."): a drag of the whole screen's height is the lever's full travel, times 1 + (the finger's speed / slow px/s) squared, at the most `most`; a touch that moves under `tap` px in under tapMs is a tap; a tap at a lever under `idle` clicks the prop off, and a tap on a prop that is off clicks it on (the match's length: render/match.js). Build 215: snap: an engine's own throttle this near to the others falls in line with them (build 94's; Tony, build 62). Claude's numbers
  const TRIM_MS = 2; // build 161: ms of a refresh, at the most, for the auto trim's solve (one call of the lattice's air at the least). Claude's number
  const GAP = 24; // build 142: steps (0.2 s of game time) at least between two reads of the structure as it stands. In a crash a search for the pieces ends every few steps, and a read a step would
  // keep both read stages busy and hold the steps back. So a read waits GAP steps after the one before, and then it takes the newest pieces. Claude's number
  const G = {
    canvas: null, gpu: null, E: null, R: null, St: null, Wn: null, Air: null, T: null, gen: 0, said: '', fault: '', apipShown: false, Sx: null, Sm: null, reads: [], readAt: -1, readOut: -1, readLook: false, lookAt: -Infinity, V: F.leave.make(), // V: the leave off the screen (build 150, proc/leave.js) // Sx: the plane as it stands (build 142), reads: its read stages, readAt: the step after which a read copies the structure; readLook, lookAt (build 212): that read is a look, and the step of the last look; readOut (build 240): the newest read that is not back yet, or -1
    fn: new Float64Array(F.FN.n), kinds: new Float64Array(F.pacer.KINDS), C: F.clock.make(), K: F.keeper.make(), rng: F.rng.make(KP.seed), I: F.inputs.make(4096), ring: F.ring.make(), Q: F.pacer.make(), P: F.perf.make(),
    show: null, left: null, fullAt: -1e9, stages: [], inFlight: 0, frameNo: 0, kSince: 0, sub: [null], cpTs: null, rpTs: undefined, vsTs: undefined, qs: null, qres: null,
    snaps: [], snapNewest: null, snapPending: null, snapPendingK: -1, snapStage: null, snapBusy: false, snapAt: -1, snapEvery: false, snapTime: 0, saveTime: 0, snap0: null,
    Sp: null, Gr: null, grow: false, spSaid: '', spKey: -1, spUnfit: 0, plane: '', // Sp: the spider (build 156, proc/spider.js); Gr: the growth (proc/grown.js: the start's image, its ranks, its flight); grow: home makes the start plane
    stopAt: Infinity, run: false, up: false, first: null, /* up (build 399): the page's start is through, so the plane stands and the flight is the player's. first: the test that was asked for before that */ expectLoss: false, lostCount: 0, badStamps: 0, nonFinite: 0, lostSolve: 0, onAnswer: null, onSnap: null, onStep: null, el: {},
    test: location.hash.indexOf('test') >= 0 || location.search.indexOf('bench') >= 0, grabWant: null, // test mode; a test's request to read the next drawn frame back
    skel: false, hides: 0, hidMs: 0, hidAt: -1, hidFirst: -1, hidLog: [], // build 147: the Skeleton button's view (the sticks alone); and how often and how long the phone hid the page, for the accept test's report
    views: [], // build 179: the accept test's views of its checks' engines, the newest on top (look)
    pipOn: false, pipRect: { x: 0, y: 0, w: 0, h: 0 } // build 198: the bird camera's window: shown or not, and its place on the canvas (px)
  };
  function u64(dv, o) { return dv.getUint32(o, true) + dv.getUint32(o + 4, true) * 4294967296; }
  function status(s) { if (G.el.status) G.el.status.textContent = s; }

  function makeParts() { // the GPU's small buffers that the frame loop reuses: the answer stages, the timestamp queries and the snapshot stage
    const dev = G.gpu.dev, U = GPUBufferUsage, gen = ++G.gen;
    G.stages = [];
    for (let i = 0; i < T.inFlight; i++) {
      const st = { buf: dev.createBuffer({ size: L.stage, usage: U.MAP_READ | U.COPY_DST }), sum: dev.createBuffer({ size: T.kmax * L.sum * 4, usage: U.MAP_READ | U.COPY_DST }), kinds: new Float64Array(F.pacer.KINDS), wait: 0, at: 0, busy: false, frame: 0, first: 0, k: 0, t: 0, ts: false, shows: false, win: false, gen: gen }; // win (build 198): the answer holds the window's pass // shows (build 150): the answer holds the draw's answer
      st.done = function () { if (st.wait) st.wait = 2; else answer(st); }; st.told = function () { const both = st.wait === 2; st.wait = 0; told(st); if (both) answer(st); }; // build 315: sum, the steps' own answer (told), which comes before the picture's (answer). wait: 1 while it is on its way, 2 once the picture's is in before it. at: the refresh that sent the steps
      st.fail = function () { if (st.gen === G.gen && st.busy) { st.busy = false; st.wait = 0; G.inFlight--; } };
      G.stages.push(st);
    }
    G.inFlight = 0; G.Q.credit = 0; G.Q.off = NaN; G.Q.timed = !!G.gpu.ts; // build 182: the pacer's credit starts empty, and it reads the GPU's timestamps where the device has them
    G.snapStage = dev.createBuffer({ size: F.snapshot.stageSize(G.E), usage: U.MAP_READ | U.COPY_DST }); G.snapBusy = false;
    G.snapDoneFn = function () { snapDone(gen); };
    G.reads = []; G.readAt = -1; G.readOut = -1; G.readLook = false; G.lookAt = -Infinity; // build 142: two stages for the reads of the structure as it stands (the marks, then the pieces)
    for (let i = 0; i < 2; i++) { const rs = { buf: dev.createBuffer({ size: G.E.m * 4 + G.E.pcsBytes + (G.E.m - G.E.nS) * 8 + G.E.n * 32 + (G.E.m - G.E.nS) * 96, usage: U.MAP_READ | U.COPY_DST }), busy: false, step: -1, gen: gen }; rs.done = function () { readDone(rs); }; rs.fail = function () { if (rs.gen === G.gen) rs.busy = false; }; G.reads.push(rs); }
    G.snapFailFn = function () { if (gen === G.gen) G.snapBusy = false; };
    if (G.gpu.ts) {
      G.qs = dev.createQuerySet({ type: 'timestamp', count: 8 }); // 8 from build 198: the bird camera's window's pass too
      G.qres = dev.createBuffer({ size: 64, usage: U.QUERY_RESOLVE | U.COPY_SRC });
      G.cpTs = { first: { timestampWrites: { querySet: G.qs, beginningOfPassWriteIndex: 0 } }, last: { timestampWrites: { querySet: G.qs, endOfPassWriteIndex: 1 } }, both: { timestampWrites: { querySet: G.qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } } }; // the steps' pass writes the start and the end (first and last serve the tests' pass-a-dispatch timing)
      G.rpTs = { querySet: G.qs, beginningOfPassWriteIndex: 2, endOfPassWriteIndex: 3 };
      G.vsTs = { timestampWrites: { querySet: G.qs, beginningOfPassWriteIndex: 4, endOfPassWriteIndex: 5 } }; // build 150: the pass after the draw that says what shows
      G.wpTs = { querySet: G.qs, beginningOfPassWriteIndex: 6, endOfPassWriteIndex: 7 }; // build 198: the bird camera's window's pass
    } else { G.cpTs = null; G.rpTs = undefined; G.vsTs = undefined; G.wpTs = undefined; }
    if (G.snaps.length === 0) G.snaps.push(F.snapshot.make(G.E), F.snapshot.make(G.E)); // two, so the newest stays whole while the next one fills
  }
  async function build(long) { // the engine and the renderer on the current device. long: see stand, only behind the dart
    const gpu = G.gpu, same = () => { if (G.gpu !== gpu) throw new Error('the GPU reset while its plane was made'); }; // (build 399: a start that a lost GPU cut off must not go on beside the one after it)
    if (F.proof && !F.proof.later()) await F.proof.settle(G, (t) => { status(t); F.splash.say('First start of a new build. A short check of the physics, once.'); }, !!long); /* build 373: at the first start on a GPU the new step goes beside the old one (proc/proof.js) */ const made = F.engine.create(G.gpu, G.St, G.Wn, G.Air); if (long) long(); const E = await made; same(); G.E = E;
    F.engine.setHome(G.E, G.grow ? G.Gr.img : (G.Gr && G.Gr.big) || null); // build 156: a new device's engine takes home's image again
    const R = await F.render.ready(F.render.create(G.gpu, G.E)); same(); G.R = R;
    makeParts();
    resize();
  }

  function told(st) { // the steps' own answer: their summaries into the ring. Build 315 (Tony's phone's log of build 307, 2026-12-29: 926 steps in pairs went at 99 a second, with the GPU at 11.9 of 16.6 ms): a pair waits for the summary of the pair three refreshes before it, and up to build 314 that summary lay in one submit with the picture, so it came back once the picture was done, too late in one refresh of six. The steps have a submit of their own now, and their answer waits for no picture
    if (st.gen !== G.gen) return;
    const dv = new DataView(st.sum.getMappedRange()); F.perf.told(G.P, G.Q.refreshes - st.at);
    for (let i = 0; i < st.k; i++) {
      const s = st.first + i, o = i * L.sum * 4;
      F.ring.put(G.ring, s, dv, o); if (!G.testing && !sane(s)) { st.sum.unmap(); health(performance.now()); G.run = false; return; } G.fn[F.FN.told] = dv.getFloat32(o + 48, true); const fl = dv.getUint32(o + 56, true); G.C.flat = (fl & L.flag.touch) && !(fl & (L.flag.hold | L.flag.hit)) ? 1 : 0; F.clock.learn(G.C, s, G.fn); if (G.Sm) F.slowmo.look(G.Sm, G.ring, s, G.C, G.Sx, G.Wn, !!G.Sg && F.snag.live(G.Sg)); F.hear.look(G.ring, s, G.Sx); // (build 226: hear, what breaks in this slot for the sound) build 181: a hit's slow motion, from its first slot's summary
      if (fl & L.flag.lost) { G.lostSolve++; HL.lost++; } if (i === 0) st.hard = false; if (fl & L.flag.touch) st.hard = true; if (dv.getUint32(o + 32, true) !== s) G.badStamps++;
      if (dv.getFloat32(o + 28, true) > 0) G.nonFinite++;
      if (G.onAnswer) G.onAnswer(s);
    }
    st.sum.unmap();
  }
  function answer(st) { // the frame's answer: what its picture showed, and its GPU time
    if (st.gen !== G.gen) return;
    const dv = new DataView(st.buf.getMappedRange());
    if (st.shows && G.Sp) { G.Sp.all = F.opts.free(G); G.Sp.auto = G.grow && !G.testing && !G.arena; G.Sp.first = G.testing || G.arena ? 0 : Math.max(0, F.loot.KINDS.indexOf(F.opts.O.plume)); /* build 355: the feathers that the player wants first */ G.Sp.holds = G.testing || G.arena || !G.grow ? 0 : F.device.holds(); G.Sp.over = G.Sp.holds > 0 && F.keeper.resting(G.K, G.Wn) ? F.device.M.cap : 0; /* build 319 */ G.Sp.ground = F.keeper.low(G.Wn, G.ring, G.ring.newest); { const on = flying() && !G.C.paused, calm = !F.birds.S.hush /* build 333: a jay's scream stops her and the ants */, tied = G.tied = F.snag.plan(G.Sg, G.K, G.Wn, G.Sp, G.Sx, G.Tr, G.ring, G.I, G.C.k, on && !G.testing, !calm, F.crane.hauls(G.Cr)); if (tied && G.Cr.st > 0) F.crane.drop(G.Cr, G.I, G.C.k); F.crane.plan(G.Cr, G.K, G.Wn, G.Sp, G.Sx, G.ring, G.I, G.C.k, on && !tied); G.Sp.stand = on && !tied && F.float.waits(G.Fl, G.K, G.Wn, G.ring); G.Sp.swift = F.float.pace(G.K, G.Wn); F.float.wheels(G.Fl, G.K, G.Wn, G.Sp, G.C.k); G.Sp.reel = F.float.reels(G.K); G.Sp.combat = F.birds.S.battle; /* build 295: while the birds' battle music plays */ F.spider.plan(G.Sp, G.Sx, G.I, G.C.k, on && calm && !F.crane.busy(G.Cr) && !(tied && !G.Sp.quick)); if (G.Crew) F.ants.work(G.Crew.board, G.Sp, G.I, G.C.k, on && calm && !G.testing && !F.crane.busy(G.Cr) && !tied); /* the Hundred Ants after her */ } F.shove.look(G.Sh, G.K, G.Wn, G.Fl, G.Sx, G.ring, flying() && G.I.live && !G.C.paused && !G.testing && !G.tied && G.Cr.st !== 1 && G.Cr.st !== 2, G.Wn.grow ? G.Wn.grow.glide.c : null); F.float.plan(G.Fl, G.K, G.Wn, G.Sp, G.Sx, G.ring, G.I, G.C.k, flying() && !G.C.paused && !G.tied && G.Cr.st !== 1 && G.Cr.st !== 2); } // (build 218: reel, her webs pull) (build 206: all, the part limits off) build 156: the spider's parts whose work ends in the next steps, each at its own step in the log
    if (st.shows) F.hear.sheets(dv.getUint32(L.shows + 4, true), G.ring, G.Wn); // build 226: the squares that came loose
    if (st.shows) F.leave.answer(G.V, dv, L.shows, G.I, G.E.n, G.fn, G.C.k, F.float.reels(G.K) || F.keeper.resting(G.K, G.Wn)); // build 150: what the drawn frame showed. A loose square that did not show for the grace leaves, as an input. Build 153: and a cut part
    let gpuMs = -1, stepMs = -1; // the steps' passes, the draw's pass and the pass that says what shows, and for the pacer the frame's GPU time over its steps
    let drawMs = -1, visMs = -1;
    let pipMs = -1, waitMs = -1; // build 198: the bird camera's window's pass. Build 247: how long the frame's work waited for the GPU
    let passMs = -1; if (st.ts) { const c = (u64(dv, TS + 8) - u64(dv, TS)) / 1e6, r = (u64(dv, TS + 24) - u64(dv, TS + 16)) / 1e6, v = st.shows ? (u64(dv, TS + 40) - u64(dv, TS + 32)) / 1e6 : 0, p = st.win ? (u64(dv, TS + 56) - u64(dv, TS + 48)) / 1e6 : 0; if (c >= 0 && r >= 0 && v >= 0 && p >= 0) { if (st.k > 0) waitMs = F.pacer.begins(G.Q, u64(dv, TS) / 1e6, st.sub); gpuMs = c + r + v + p; drawMs = r; passMs = c; if (st.shows) visMs = v; if (st.win) pipMs = p; if (st.k > 0) stepMs = gpuMs / st.k; } }
    st.buf.unmap(); st.busy = false; G.inFlight--; F.pacer.answered(G.Q, st, passMs, drawMs >= 0 ? drawMs + Math.max(0, visMs) + Math.max(0, pipMs) : -1, waitMs); if (st.k > 0) { F.perf.way(G.P, G.E.slotF[(st.first + st.k - 1) % L.slots][71], st.hard, st.k, passMs, drawMs, performance.now(), st.pairs); } // build 182: the slots a refresh, from the frame's GPU time (build 198: the window's pass is draw time too)
    G.fn[F.FN.ansMs] = performance.now() - st.t; G.fn[F.FN.ansGpu] = gpuMs; G.fn[F.FN.ansStep] = stepMs; G.fn[F.FN.ansDraw] = drawMs; G.fn[F.FN.ansVis] = visMs; G.fn[F.FN.ansPip] = pipMs; F.perf.answer(G.P, G.frameNo - st.frame, G.fn);
  }
  function snapDone(gen) { // a snapshot's GPU part has arrived
    if (gen !== G.gen) return;
    F.snapshot.fill(G.snapPending, G.snapStage.getMappedRange(), G.snapPendingK);
    G.snapStage.unmap(); snapWhole();
  }
  function snapWhole() { // the snapshot is whole once its GPU part and its newest read of the structure are in (build 145)
    const S = G.snapPending; if (!S.gpuIn || S.wait >= 0) return;
    G.snapBusy = false; G.snapNewest = S; if (G.left) keepLeft();
    if (G.onSnap) G.onSnap(G.snapNewest);
  }

  function watch(s) { // build 142: the plane as it stands. Step s waits for the summary of step s - lag (gateOk), and that summary carries the pieces' generation. One that the CPU does not hold yet
    // asks for a read of the marks and the pieces right after step s, GAP steps or more after the read before, so every run reads at the same steps. Generation 0 is the plane whole, with no
    // read. Returns 1 for a read after step s, 2 when no read stage is free (step s waits, as it waits for a late summary), and 0 for nothing to read
    const q = s - T.lag, at = F.ring.at(G.ring, q <= 0 ? 0 : q), g = G.ring.u[at + 24], pc = G.ring.u[at + 35]; // build 192: pc, the paper's flags' count (the summary's word 35): a change asks for a read too, so the spider sees the paper that the plane's speed lets her patch again
    if (g === G.Sx.want && pc === G.Sx.pwant) return spiderLook(s);
    if (g === 0 && pc === 0) { G.Sx.want = 0; G.Sx.pwant = 0; return 0; } // the plane as home made it. Build 158: the step that takes the plane home gives the CPU home's plane itself (fill), so nothing is made here. Up to build 157 this line made it again some steps after that step, and with it the parts that the spider sent in those steps left her copy of the plane: she sent them a second time
    if (s < G.Sx.last + GAP) return 0;
    for (let i = 0; i < G.reads.length; i++) if (!G.reads[i].busy) { G.Sx.want = g; G.Sx.pwant = pc; G.readAt = s; G.Sx.last = s; G.readOut = s; return 1; } // readOut (build 240): the newest read that is asked and not back yet, or -1
    return 2;
  }
  function spiderLook(s) { // build 212: a look at the marks right after step s, for a spider at rest that waits for a new stick's two joints to come near enough, or whose last part no read shows yet (proc/spider.js's looks): such a stick
    // starts no read of its own. A look changes nothing but her copy of the marks (proc/stands.js), and it takes no part in the reads' schedule, so a replay needs none. 1: a look after step s, 0: none
    const wait = G.Sp && G.I.live ? F.spider.looks(G.Sp, s) : 0, bird = G.I.live && ((F.birds.S.look >= 0 && s > F.birds.S.look) || (!!G.Fire && F.fire.wants(G.Fire, s))); if (!bird && (!(wait > 0) || s < G.Sx.last + wait || s < G.lookAt + wait)) return 0; // (bird, build 237: after a bird's yank: did the part come off)
    for (let i = 0; i < G.reads.length; i++) if (!G.reads[i].busy) { if (bird && s > F.birds.S.look) F.birds.S.look = -1; G.lookAt = s; G.readAt = s; G.readLook = true; return 1; }
    return 0;
  }
  function readDone(rs) { // a read of the structure is back: the marks and the pieces after step rs.step. An older read than the plane as it stands holds changes nothing
    if (rs.gen !== G.gen) return;
    const u = new Uint32Array(rs.buf.getMappedRange()), m = G.E.m, pw = G.E.pcsBytes / 4, nq = m - G.E.nS, rec = F.stands.record(u.subarray(0, m), u.subarray(m, m + pw), rs.step, G.St, u.subarray(m + pw + nq), u.subarray(m + pw, m + pw + nq)); // build 192: the marks, the pieces, and each square's paper flag. Build 262: and its count with its material
    if (rs.fire) { rs.fire = false; if (G.Fire && rs.step > G.Fire.step) F.fire.read(G.Fire, rs.step, rec.mrk, new Float32Array(u.buffer, u.byteOffset + 4 * (m + pw + 2 * nq), 8 * G.E.n), (j) => rec.lab[j] === rec.main, new Float32Array(u.buffer, u.byteOffset + 4 * (m + pw + 2 * nq) + 32 * G.E.n, 24 * nq)); }
    rs.buf.unmap(); rs.busy = false; if (rs.look) { F.stands.look(G.Sx, rec); return; } if (G.readOut === rs.step) G.readOut = -1; // build 212
    if (rs.step > G.Sx.step) { F.stands.read(G.Sx, rec); F.trim.ask(G.Tr, true); } // build 161: and the auto trim solves for the plane as it stands now (trimWork)
    const S = G.snapPending; if (S && G.snapBusy && S.wait === rs.step) { F.stands.put(S.st, rec); S.wait = -1; snapWhole(); } // and a snapshot that waits for this read takes its record
  }
  function gateOk(s) { const q = s - T.lag; return F.ring.has(G.ring, q <= 0 ? 0 : q); } // step s may run once the summary of step s - lag is on the CPU
  const PARTS = { b: new Float64Array(6 * 160), n: 0, ver: -1 }; // build 288: the boxes of the plane's parts as it stands, for the wood on its way (proc/world.js's partsOf)
  function fill(s) { // the inputs of step s: the step, the logic's acceleration and the inputs' kick
    const P = G.E.slotF[s % L.slots], U = G.E.slotU[s % L.slots];
    P[0] = 1 / T.rate; P[1] = 0; P[2] = 0; P[3] = 0;
    const touches = F.inputs.forStep(G.I, s, P, G.fn); if (G.Wn && G.Wn.wood && PARTS.ver !== G.Sx.ver) { PARTS.ver = G.Sx.ver; G.Wn.parts = F.world.partsOf(G.St, G.Sx.on, G.Sx.c, PARTS); }
    F.keeper.step(G.K, s, P, G.ring, touches, G.Wn, G.I.c); { const h = G.St.hung, g = G.Wn.pk ? G.Wn.pk.guns : null; let same = true; if (g) for (let i = 0; i < h.length; i++) if (h[i] !== g[i]) { h[i] = g[i]; same = false; } if (!same) loadIs(P[11] > 1.5); } // the logic: the pull, a throw or the way home on a touch, and the flaps from the controls
    if (G.onStep) G.onStep(s); // build 200: a test's look at the logic of each step it records (the accept test's super wind)
    if (G.I.c[153] > 0) { const H = G.E.home, im = F.slide.flip(G, s, P); if (im) { F.engine.setHome(G.E, im); for (const q of im.plain) F.engine.setMade(G.E, G.St.nS + q, G.Sx.vane[q]); G.turned = { H: H }; if (G.Fire) F.fire.moved(G.Fire, im.from, s); if (G.I.live && im.mounts.length) { F.cardgame.rides(CW, im.mounts); F.suds.rides(G.Suds, G.Gun.spots, im.mounts); F.lamp.rides(G.Lamp); } } } // build 292: the plane turns into its next form in this step (proc/slide.js): a set, whose image takes home's place on the GPU for this one submit (submit)
    if (P[11] > 1.5 && P[11] < 4.5) { HL.set = P[11] === 4 ? s : -1e9; HL.at[0] = P[24]; HL.at[1] = P[25]; HL.at[2] = P[26]; F.nav.aim.set = s; F.hear.reset(s); if (G.Sm) F.slowmo.reset(G.Sm, G.C, s); F.stands.design(G.Sx); G.Sx.step = s; G.readOut = -1; if (G.Fire) F.fire.clear(G.Fire); if (G.Sp) { F.spider.reset(G.Sp, s, P[11]); F.float.reset(G.Fl); F.crane.reset(G.Cr); F.snag.reset(G.Sg, G.Sp); } F.slide.reset(); if (P[11] === 3 && G.I.live) for (const kd of [7, 8, 15, 27]) F.inputs.dropAhead(G.I, s, kd); { const gw = P[11] === 4 ? G.Wn.grow : null; F.trim.reset(G.Tr, gw ? gw.act : null, gw && gw.act ? gw.act[8] : NaN, gw ? gw.pull0 : NaN); } if (G.I.live) F.inputs.dropAhead(G.I, s, 9); } // (build 158: and the plane as it stands on the CPU is home's from this step, not from the step where the summary says so some steps later: the spider plans from it at once, and a read from before this step changes it no more, nor a snapshot's part: build 240) // Build 156: home makes the plane of its image (the start plane when the growth is on), and the spider starts again at her seat with a full load
    U[12] = G.E.n; U[13] = G.E.m; U[14] = s; U[15] = s % L.sumSlots;
    P[127] = F.stands.word(G.Sx, s, P); // build 253: the size of the plane as it stands, for the GPU's work in this step (particle/engine.js's recordSteps)
    P[41] = F.clock.next(G.C, s); // build 181: the slow motion's least kind for this slot (proc/clock.js), which the GPU's tdecide reads
  }
  function loadIs(home) { // the guns that stand are others from this step on (G.St.hung, proc/weigh.js): the plane's masses on the CPU take it (proc/frame.js's masses), and the auto trim solves for the new balance point. home: the step brings the plane home, which reads it anew
    if (!home) { F.stands.middle(G.Sx); G.Sx.ver++; F.trim.ask(G.Tr); }
  }
  const unread = (r) => !r.busy;
  function sent(s, pair, paid) { const q = F.pacer.kindOf(G.E.slotF[s % L.slots][71], pair), n = pair ? 2 : 1; G.kinds[q] += n; if (paid) F.pacer.spend(G.Q, q, n); } // build 326: the step s goes, alone or as one slot with the step before it: how many steps of each kind go in this refresh, and their price
  function submit(useClock, maxSteps, draw) { // the one path that records steps, a snapshot and a draw, and submits them: the frame loop, the warm-up and the replay all use it (its time at G.fn[FN.now], set by the caller)
    const dev = G.gpu.dev, first = G.C.k + 1, fn = G.fn, now = fn[F.FN.now];
    let k = 0, pairs = 0; const PC = F.pacer; G.kinds.fill(0); if (useClock) PC.refill(G.Q); // build 326: the ms of the GPU that this refresh has for its steps (proc/pacer.js's credit)
    while (k < maxSteps && (!useClock || PC.may(G.Q)) && G.C.k < G.stopAt && (!useClock || F.clock.due(G.C)) && gateOk(G.C.k + 1)) {
      const pm = F.inputs.find(G.I, G.C.k + 1, 11); if (pm >= 0) { if (k > 0) break; patchApply(G.I.v[pm * 4 + 1], G.I.v[pm * 4 + 2], G.I.v[pm * 4 + 3]); } // build 199: the ground mesh moves before this step, between two submits
      // (before the watch: a watch that asks for a read after this step, and then a move's break, would leave the read's ask with no read)
      const s = G.C.k + 1, two = s < G.stopAt && s !== G.snapAt && !F.keeper.lone(G.K, s, G.ring) && F.inputs.find(G.I, s + 1, 11) < 0 && F.inputs.find(G.I, s, 27) < 0 && F.inputs.find(G.I, s + 1, 27) < 0; const turns = F.inputs.find(G.I, s, 27) >= 0; if (turns && k > 0) break; // (build 292: a step that turns the plane goes in a submit of its own)
      // build 287: may this step go with the next one, as one slot of twice the time (proc/keeper.js's far)? Then both wait until both can go
      if (two && ((k > 0 && k + 2 > maxSteps) || !gateOk(s + 1) || !G.reads.some(unread))) break;
      const w = watch(s); if (w === 2) break; // build 142: a read of the structure that no stage can take yet: the steps wait
      fill(s); const look = w === 1 && G.readLook; if (two && (w === 0 || look) && F.keeper.far(G.K, s, G.E.slotF[s % L.slots], G.Wn, G.ring)) {
        if (look) { G.readAt = -1; G.readLook = false; } let w1 = watch(s + 1); if (look) { G.lookAt = s + 1; if (w1 === 0) { w1 = 1; G.readAt = s + 1; G.readLook = true; } } // build 334: a look waits for the end of the pair. A replay has no looks, so up to build 333 a look after the first step of a pair took the pair apart in the flight alone, and the flight again from its log ended in another state (one of five flights with a peacock)
        const P = G.E.slotF[s % L.slots], Q = G.E.slotF[(s + 1) % L.slots]; fill(s + 1); if (F.keeper.far(G.K, s + 1, Q, G.Wn, G.ring) && F.keeper.join(P, Q)) { F.clock.pair(G.C, s); pairs++; sent(s + 1, true, useClock); } else { sent(s, false, useClock); sent(s + 1, false, useClock); }
        G.C.k += 2; k += 2; if (G.C.k === G.snapAt || w1 === 1) break; continue; }
      G.C.k++; k++; sent(s, false, useClock);
      if (G.C.k === G.snapAt || w === 1 || turns) break; // a snapshot asked for at this step holds exactly this step, and so does a read of the structure (build 142)
    }
    if (useClock && F.clock.due(G.C)) F.perf.held(G.P, !PC.may(G.Q) || k + 2 > maxSteps ? 0 : !gateOk(G.C.k + 1) || !gateOk(G.C.k + 2) ? 1 : 2); // build 315: a step is due and does not go, so the game loses its time (settle): there is no room on the GPU, an answer is late, or a read of the plane is on its way
    if (useClock) F.clock.settle(G.C);
    if (G.Sp && k > 0) F.spider.charge(G.Sp, k / T.rate, flying()); // build 156: the super build charges by the cruise's own time
    const snap = !G.snapBusy && (G.C.k === G.snapAt || (G.snapEvery && now - G.snapTime >= F.SNAP.every * 1000));
    if (useClock && !draw && k === 0 && !snap) return 0; // a refresh with no draw, no step due and no snapshot submits nothing (build 127)
    F.engine.writeInputs(G.E, first, k);
    let enc = dev.createCommandEncoder();
    F.engine.recordSteps(G.E, enc, first, k, G.cpTs);
    let st = G.stages[0];
    for (let i = 0; i < G.stages.length; i++) if (!G.stages[i].busy) { st = G.stages[i]; break; }
    if (k > 0) F.engine.copySummaries(G.E, enc, first, k, st.sum, 0);
    let rs = null; // build 142: the structure as it stands after this step, in a free read stage (watch kept one free)
    if (k > 0 && G.readAt === G.C.k) { for (let i = 0; i < G.reads.length; i++) if (!G.reads[i].busy) { rs = G.reads[i]; break; } enc.copyBufferToBuffer(G.E.buf.mrk, 0, rs.buf, 0, G.E.m * 4); enc.copyBufferToBuffer(G.E.buf.pcs, 0, rs.buf, G.E.m * 4, G.E.pcsBytes); enc.copyBufferToBuffer(G.E.buf.mrk, 4 * (G.E.m + G.E.nS), rs.buf, G.E.m * 4 + G.E.pcsBytes, (G.E.m - G.E.nS) * 8); /* build 262: each square's count with its material, then the paper's flags: they lie side by side */ if (G.Fire && F.fire.wants(G.Fire, G.C.k)) { enc.copyBufferToBuffer(G.E.buf.pos, 0, rs.buf, G.E.m * 4 + G.E.pcsBytes + (G.E.m - G.E.nS) * 8, G.E.n * 32); enc.copyBufferToBuffer(G.E.buf.pap, 0, rs.buf, G.E.m * 4 + G.E.pcsBytes + (G.E.m - G.E.nS) * 8 + G.E.n * 32, (G.E.m - G.E.nS) * 96); rs.fire = true; } /* the fire: each joint's place and each sheet's, while something burns */ rs.step = G.C.k; rs.busy = true; rs.look = G.readLook; G.readLook = false; G.readAt = -1; }
    if (snap) {
      const S = G.snaps[G.snaps[0] === G.snapNewest ? 1 : 0], f0 = F.snapshot.record(G.E, enc, G.C.k, G.snapStage);
      F.snapshot.capture(S, G.E, G.C.k, f0, G.K, G.rng, G.Wn.mesh, G.Wn.pk, F.birds.S.wave);
      S.wait = F.stands.save(G.Sx, S.st, G.readOut); // builds 144 and 240: the reads' schedule, and the plane as the newest read holds it: whole now, or once that read comes in (readDone)
      G.snapPending = S; G.snapPendingK = G.C.k;
      if (G.C.k === G.snapAt) G.snapAt = -1;
    }
    if (k > 0) { G.sub[0] = enc.finish(); st.sub = performance.now(); dev.queue.submit(G.sub); st.first = first; st.k = k; st.at = G.Q.refreshes; st.wait = 1; st.sum.mapAsync(GPUMapMode.READ).then(st.told, st.fail); enc = dev.createCommandEncoder(); } // build 315: the steps go ahead of the picture (told)
    // Build 337 (Tony's phone, 2026-12-29, 19:08: one wrong count in the small viewport, and a black screen): an error of the page in the small viewport costs that viewport's picture alone, and one in the big picture costs that picture. Up to build 336 it left this function between the two submits, while the steps' answer was on its way in a stage that still counted as free. So the next steps went into that stage, and the GPU threw them away.
    // The small viewport records into orders of its own (pip), and reportError hands the error to the page's own line (heard)
    const ts = draw && G.gpu.ts; let ok = draw, shows = false, win = false, pip = null;
    if (draw) try { F.render.resize(G.R, G.canvas.width, G.canvas.height); fn[F.FN.dt] = G.Q.dt; fn[F.FN.aspect] = G.canvas.width / G.canvas.height; F.clock.alpha(G.C, fn); F.clock.shown(G.C, fn, G.ring.newest); fn[F.FN.follow] = G.K[0] !== 0 && (G.K[1] === 3 || G.testing) ? 1 : 0; fn[F.FN.pull] = G.K[35] === 1 ? G.K[32] : 0; fn[F.FN.crash] = G.Sm.flew ? -1 : G.Sm.guess; fn[F.FN.crashN] = G.Sm.crashes; for (let i = 0; i < 4; i++) fn[F.FN.flap + i] = G.K[11 + i]; fn[F.FN.split] = G.K[41]; G.R.paper = !G.skel; fn[F.FN.step] = G.C.k; F.slide.at(G, fn[F.FN.alpha]); F.slide.sound(); F.nav.aim.two = G.C.two; craneView(); const vp = F.nav.frame(fn, G.ring); ghostLines(); craneLines(); wheelsDraw(); F.birdview.draw(G.R, F.nav.eye, BVW); fireWatch(); gunDraw(); { const dt = Math.min(0.1, Math.max(0, G.Q.dt)); if (G.Camp && G.Camp.dawn && !F.render.risen(SK.t)) SK.t = F.render.dawn(SK.t, dt); /* the engines came on at the campfire: the night ends (Tony, 2026-12-31, 17:34 UTC: "The game and night end when the engines are turned on.") */ else { if (G.Camp) G.Camp.dawn = false; if (!(CX.rest && F.render.nightOf(G.R) >= 1)) SK.t += dt; } /* the night holds while the plane stands (Tony, 2026-12-24: "Night will drag on if you're stopped."): the moon stays where it is */ fireLight(); { const v = flying() && !G.testing ? F.lamp.veil(G.Lamp, F.render.nightOf(G.R), G.Spark.u) : 0; F.birdview.dark(v); F.lives.hide(v > F.lamp.BLIND); } F.render.shade(G.R, G.R.valley && fn[F.FN.follow] > 0.5 && !!G.Sx, F.nav.mid, reachNow(), SK.t, F.nav.nose(G.ring), dt); } F.render.draw(G.R, enc, vp, fn, G.rpTs, F.nav.aim);
      shows = F.render.shows(G.R, enc, G.C.k, ts ? G.vsTs : undefined, F.leave.turn(G.V, G.Sx)); if (shows) enc.copyBufferToBuffer(G.R.vout, 0, st.buf, L.shows, 32); // build 150: what shows in this frame, with the frame's own view, into the frame's answer. Build 153: the frame also looks at one piece, in turn
    } catch (e) { ok = shows = false; enc = dev.createCommandEncoder(); stops('The picture', e); } // the view follows the plane in a glide
    if (ok && pipShow(fn[F.FN.follow] > 0.5 && !G.show) && G.pipRect.w > 1 && G.pipRect.h > 1) try { pip = dev.createCommandEncoder(); const at = F.nav.piv, rc = G.pipRect, rel = (F.pip.S.who === 1 && spiderAt(SA)) || (F.pip.S.who === 2 && gunnerAt(SA)) || (F.pip.S.who === 3 && flying() && (F.camp.where(G.Camp, 'chris', SA) || F.crew.at(G.Crew, 'chris', SA))) ? SA : null; if (rel) for (let i = 0; i < 3; i++) rel[i] -= at[i]; const wp = F.pip.frame(at, fn[F.FN.dt], F.render.floorAt(G.R, fn, at[0] + (rel ? rel[0] : 0), at[1] + (rel ? rel[1] : 0)), rc.w / rc.h, rel); critters(1, F.pip.S.who > 1 || F.talk.S.id ? F.pip.eye : null); F.render.window(G.R, pip, wp, F.pip.eye, fn, rc, ts ? G.wpTs : undefined); win = true; } catch (e) { pip = null; stops('The small viewport', e); } // build 198: the bird camera's window (proc/pip.js) shows while the view follows the plane, once the page placed its frame
    const end = pip || enc, grab = ok && G.grabWant ? G.grabWant : null;
    if (grab) { grab.w = G.R.tex.width; grab.h = G.R.tex.height; grab.bpr = Math.ceil(grab.w * 4 / 256) * 256; grab.fmt = G.gpu.fmt; grab.buf = dev.createBuffer({ size: grab.bpr * grab.h, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); end.copyTextureToBuffer({ texture: G.R.tex }, { buffer: grab.buf, bytesPerRow: grab.bpr }, [grab.w, grab.h]); G.grabWant = null; } // tests only
    if (ts) { end.resolveQuerySet(G.qs, 0, 8, G.qres, 0); end.copyBufferToBuffer(G.qres, 0, st.buf, TS, 64); } // 6 from build 150: the steps' pass, the draw's pass, and the pass that says what shows
    else end.copyBufferToBuffer(G.E.buf.sum, 0, st.buf, 0, 16); // something for the answer to carry
    G.sub[0] = enc.finish(); if (pip) G.sub[1] = pip.finish(); if (k === 0) st.sub = performance.now(); dev.queue.submit(G.sub); G.sub.length = 1; G.sub[0] = null; if (G.turned) { F.engine.setHome(G.E, G.turned.H); G.turned = null; } // build 292: home's image again
    st.busy = true; st.frame = ++G.frameNo; st.first = first; st.k = k; st.pairs = pairs; st.kinds.set(G.kinds); st.t = now; st.ts = ts; st.shows = shows; st.win = win; G.inFlight++;
    st.buf.mapAsync(GPUMapMode.READ).then(st.done, st.fail);
    if (snap) { G.snapBusy = true; G.snapTime = now; G.snapStage.mapAsync(GPUMapMode.READ).then(G.snapDoneFn, G.snapFailFn); }
    if (rs) rs.buf.mapAsync(GPUMapMode.READ).then(rs.done, rs.fail);
    if (grab) grab.buf.mapAsync(GPUMapMode.READ).then(function () { grab.data = new Uint8Array(grab.buf.getMappedRange().slice(0)); grab.buf.unmap(); grab.buf.destroy(); grab.res(grab); }); // tests only
    return k;
  }
  const MOST9 = 120; // Claude's number: 2 s at 60 pictures a second
  const SURE = 4000; // Claude's number: ms in which the second tap on Reset counts
  const CALM = 2; // build 399: how many pipelines the game makes at a time while the dart flies over it (Claude's number)
  const LOOK = { az: -2.2, el: 0.45, fill: 0.8, gap: 30, w: 5 }; // build 179, Claude's: a check's camera behind the plane and to its left (as M1's throws) and 26 degrees up, the plane's reach across FILL of the view's
  // narrower half, and at most a draw every GAP ms. Build 180: its anchor (the plane's middle and reach) follows the check's aim on a critically damped spring of W rad/s (as proc/nav.js's ease), so it never shakes
  function look(v) { // build 179: while the game's own loop waits (G.run false), the newest view of an accept test's check (accept.js's watch): its engine's newest step, drawn with a still camera that
    // frames the plane (v.at, v.r). Tony, 2026-12-16: "the tests with no rendering are my freeze complaint", and "If a cpu test is super slow, just show me the slideshow". A draw waits for the one before
    if (v.busy || !v.R.pipe) return;
    const now = performance.now(); if (now - v.t < LOOK.gap) return; const dt = v.t ? (now - v.t) / 1000 : 0; v.t = now;
    const dev = G.gpu.dev, w = G.canvas.width, h = G.canvas.height, fn = v.fn, FN = F.FN, e = v.e, CAM = F.nav.CAM, aspect = w / h;
    if (v.E === G.E && G.ring.newest >= 0) { const o = F.ring.at(G.ring, G.ring.newest), f = G.ring.f; v.at[0] = f[o + 1]; v.at[1] = f[o + 2]; v.at[2] = f[o + 3]; } // the page's own engine: its plane where its newest summary has it
    const q = v.q; // build 180: the eased anchor (0-3 the middle and the reach, 4-7 their rates), the exact step of a critically damped spring toward the aim
    if (!v.on) { for (let c = 0; c < 3; c++) q[c] = v.at[c]; q[3] = v.r; q.fill(0, 4); v.on = 1; }
    else for (let c = 0; c < 4; c++) { const g = c < 3 ? v.at[c] : v.r, ex = Math.exp(-LOOK.w * dt), d = q[c] - g, t = (q[4 + c] + LOOK.w * d) * dt; q[c] = g + (d + t) * ex; q[4 + c] = (q[4 + c] - LOOK.w * t) * ex; }
    const half = Math.min(CAM.fov / 2, Math.atan(Math.tan(CAM.fov / 2) * aspect)), d = q[3] / (LOOK.fill * Math.sin(half)), ce = Math.cos(LOOK.el);
    e[0] = q[0] + d * ce * Math.cos(LOOK.az); e[1] = q[1] + d * ce * Math.sin(LOOK.az); e[2] = q[2] + d * Math.sin(LOOK.el); e[3] = q[0]; e[4] = q[1]; e[5] = q[2]; e[6] = CAM.fov; e[7] = aspect;
    F.nav.lookAt(v.V, e); F.nav.perspective(v.P, e, Math.max(0.01, 0.05 * d), 200 + d); F.nav.mul(v.vp, v.P, v.V);
    fn[FN.alpha] = 1; fn[FN.follow] = 0; fn[FN.eye] = e[0]; fn[FN.eye + 1] = e[1]; fn[FN.eye + 2] = e[2]; fn[FN.eye + 3] = e[6];
    F.render.resize(v.R, w, h); const enc = dev.createCommandEncoder(); F.render.draw(v.R, enc, v.vp, fn, undefined);
    const grab = G.grabWant; // tests only: a read of this frame (window.__fbf.grab), as the loop's own draw takes one
    if (grab) { grab.w = v.R.tex.width; grab.h = v.R.tex.height; grab.bpr = Math.ceil(grab.w * 4 / 256) * 256; grab.fmt = G.gpu.fmt; grab.buf = dev.createBuffer({ size: grab.bpr * grab.h, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); enc.copyTextureToBuffer({ texture: v.R.tex }, { buffer: grab.buf, bytesPerRow: grab.bpr }, [grab.w, grab.h]); G.grabWant = null; }
    dev.queue.submit([enc.finish()]);
    if (grab) grab.buf.mapAsync(GPUMapMode.READ).then(function () { grab.data = new Uint8Array(grab.buf.getMappedRange().slice(0)); grab.buf.unmap(); grab.buf.destroy(); grab.res(grab); });
    v.busy = true; dev.queue.onSubmittedWorkDone().then(function () { v.busy = false; }, function () { v.busy = false; });
  }
  function frame(ts) { // one refresh of the screen, and what it took when a test asks for that (build 348: proc/perf.js's trace)
    requestAnimationFrame(frame); if (!G.P.tr || !G.run) { refresh(ts); return; } const k = G.C.k, d = G.Q.drawn, t = performance.now(); refresh(ts); F.perf.refresh(G.P, G, performance.now() - t, G.C.k - k, G.Q.drawn - d);
  }
  function refresh(ts) { // the steps on every refresh, the draw on every N-th (Tony's call A at build 126: the ladder's slower rate slows only the draw)
    F.music.tick(ts, F.hear.H.on && !G.testing, F.hear.H.P.mVol); // build 228: Tony's music
    if (!G.run) { F.hear.rest(ts); G.Q.lastDraw = 0; G.Q.lastTs = 0; G.kSince = 0; pipShow(false); if (G.views.length) look(G.views[G.views.length - 1]); return; } // build 198: no bird camera's window over a check's view // a stop (a test, a GPU reset) is no time in the flight: the next frame starts the pacer afresh. Build 179: a check's view shows
    const fn = G.fn, FN = F.FN; fn[FN.ts] = ts; // the frame's numbers cross each call in fn, so none is boxed
    const draw = F.pacer.tick(G.Q, fn);
    fn[FN.now] = performance.now(); health(fn[FN.now]);
    if (G.inFlight >= T.inFlight) { F.perf.held(G.P, 3); if (draw) F.pacer.skip(G.Q, fn); return; } // the GPU is behind: no new steps and game time waits; a refresh due to draw counts as a late frame
    F.device.watch(G, flying()); // build 319: does this device keep up with the plane that flies
    fn[FN.dt] = G.Q.sdt; F.pacer.load(G.Q, fn); F.clock.advance(G.C, fn); // the steps take the time since the refresh before
    F.touch.flush(G.T, G.I, fn, flying()); // the fingers' pulls on the flaps, for the steps of this frame
    scaleApply(); capsSync(); patchFollow(); // build 199: the world's scale at home, and the ground mesh that follows the plane in the valley. Build 202: the start's tree in the step and the picture
    G.kSince += submit(true, T.kmax, draw);
    F.hear.tick(G, fn[FN.now]); // build 226: what this moment sounds like
    pickWatch(); // build 203: the magnet, and the engines' count for the pool
    birdsWatch(); cardWatch(); // build 237: the birds
    trimWork(); F.slide.tick(TRIM_MS);
    if (!draw) return;
    fn[FN.iv] = G.Q.dt * 1000; fn[FN.cpu] = performance.now() - fn[FN.now]; F.perf.frame(G.P, fn, G.kSince, G.Q.lastLate); F.pacer.lateFrame(G.Q, G.Q.lastLate); G.kSince = 0; // a drawn frame's steps: all since the draw before. Build 182: on a device with no timestamps the frames' lateness steers the slots a refresh
    if (G.Q.N > 1) F.pacer.relax(G.Q, fn); // at a raised N: the way back
    F.perf.show(G.P, G, fn); if (F.splash.on()) under();
    if (!G.C.paused && !G.testing) { const t = F.keeper.say(G.K, G.Wn, G.ring) + spiderLine(); if (t !== G.said) { G.said = t; status(G.fault + t); } } // the throws' line, and in a cruise the spider's (build 156)
    superShow(); windShow(); leverShow(); pickShow(); poolShow(); chestShow(); F.shove.tick(G.Sh, performance.now()); F.shove.show(G.Sh, G.T, G.ring, fn, F.nav.vp, G.canvas.clientWidth, G.canvas.clientHeight, performance.now() / 1000, flying() && !(G.Camp && G.Camp.view.u > 0.05), G.Fl && G.Fl.stuck); F.grip.show(G.T, G.ring, fn, F.nav.vp, G.canvas.clientWidth, G.canvas.clientHeight, performance.now() / 1000, G.I.live && !G.testing && flying()); F.birdview.marks(G.T, F.nav.vp, G.canvas.clientWidth, G.canvas.clientHeight, BW.flying ? BW : null); F.tags.show(G.T, F.nav.vp, G.canvas.clientWidth, G.canvas.clientHeight, flying() && !G.testing && BW.flying ? G.Gun.list : null, F.birdview.V.chase, performance.now()); F.jump.show(G.Crew, flying() && !G.testing && !G.C.paused && G.Crew ? G.Crew.board : null, G.T, F.nav.vp, G.canvas.clientWidth, G.canvas.clientHeight); F.says.tick(BW, performance.now() / 1000); F.signs.tick(performance.now() / 1000, flying() && !G.testing && !G.arena && !G.C.paused, G); F.log.tick(performance.now() / 1000, !G.testing && !G.arena, flying() && !G.C.paused, !!G.fault); // the crew talks (proc/says.js)
    const away = flying() && !G.testing && !G.C.paused; if (away !== G.apipShown) { G.apipShown = away; G.el.home.disabled = !away; } // the Home button, in the options from build 216 on (Tony, 2026-12-24, 00:37: "Show panels and home can go in options"). It took the place of Restart there, which did the same: the start plane again, with the last size and the bands to come back to
    if (G.snapEvery && G.snapNewest && fn[FN.now] - G.saveTime > F.SNAP.save * 1000) save(fn[FN.now]); // rare: a save every 10 s
  }

  function flying() { return G.K[0] === 1 && G.K[1] === 3; } // the air acts: a glide, from its set until the catch
  function trimWork() { // build 161: the auto trim (proc/trim.js). After a read of the structure, the solve for the plane as it stands runs here in slices, TRIM_MS of a refresh at the most, and its
    // angles join the log at the next step that the CPU records, as inputs of kind 9. Only in a flight with the air, with a live log (a replay takes the log's own), and not in the accept test
    const Tr = G.Tr, mo = G.Wn && G.Wn.grow ? G.Wn.grow.motor : null, pull = mo ? F.keeper.pull(G.K) : 0; G.Sx.still = mo ? F.keeper.still(G.K) : 0; // build 164: the pull is the engine's as the newest step took it. Build 215: the mean of the props that turn, and which props are off
    if (mo && !Tr.want && Tr.job === null && G.K[35] === 1 && (G.Sx.still !== Tr.still || !(Math.abs(pull - Tr.pull) <= PULL_STEP * mo.need))) F.trim.ask(Tr); if (G.Sp) F.trim.heed(Tr, G.Sp); // the engine's pull moved from the pull of the last solve (the lever, the band's end, the off switch): a new solve
    if (!Tr.want && Tr.job === null) return;
    if (!G.I.live || (G.testing && !G.trims) || !flying()) { Tr.want = false; Tr.job = null; return; } // (build 223: G.trims: a flight of the accept test that needs it)
    if (G.C.paused) return;
    Tr.V0 = mo ? F.motor.ends(mo) : 0; const d = F.trim.work(Tr, G.Sx, pull, TRIM_MS, G.C.k, G.Sp, mo ? G.K[34] : NaN); if (Tr.n !== G.trimN) { G.trimN = Tr.n; if (G.Sp && mo) G.Sp.weak = F.keeper.uses(G.K, mo, Tr.last) > 1; } // (build 222: the spider's verdict on a lean plane: does it still fly level)
    if (d !== null) for (let i = 0; i < d.length; i++) F.inputs.insert(G.I, G.C.k + 1, 9, i, d[i], 0); // (proc/trim.js's numbers)
  }
  const CRSAY = ['', 'The spider builds a crane by the plane.', 'The spider winches the plane over with the crane.', '', 'The spider packs the crane: ' + F.PHYS.crane.sticks + ' sticks more, if the plane waits for her.', '', 'The spider walks the plane\'s nose round with the crane, down the valley.', 'The crane pulls the plane out of the river.', 'The spider builds a crane on dry ground beside the river.']; // build 214: her line while she has a crane
  const HELP = ['', 'The plane lies too far over to take off. Pull the throttle back to its center, and the spider brings her crane.', 'The engines are off. Tap the throttle, and they turn again.'], WS = new Float64Array(6);
  function craneWaits() { // build 214: 1 while a plane that the crane should bring over rests with its throttle past its center, so she waits, else 0
    if (!(F.keeper.top(G.K) > F.PHYS.float.lever) || !F.keeper.resting(G.K, G.Wn) || G.ring.newest < 0) return 0;
    return F.float.pose(G.ring.f, F.ring.at(G.ring, G.ring.newest), G.Sx.c, WS) < Math.cos(F.PHYS.float.tilt * F.D2R) ? 1 : 0;
  }
  function offWaits() { const K = G.K; return K[29] === 1 && K[F.keeper.EM] > 0 && G.Sp.now === 0 && !(G.Sp.unfit > 0) && F.keeper.resting(K, G.Wn) ? 2 : 0; } // build 222: 2 while a plane whose engines work rests with all of them off, and the spider has nothing to do
  function spiderLine() { // build 156: the spider's line in a cruise, made again only when one of its numbers changes
    const S = G.Sp; if (!S || !flying() || !G.grow) { G.spKey = -1; return ''; }
    { const t = F.slide.say(); if (t) { G.spKey = -1; return ' ' + t + F.board.line(G.Crew.board); } } // build 292
    if (G.Sg && F.snag.live(G.Sg)) { G.spKey = -1; return ' ' + F.snag.say(G.Sg); }
    const cr = G.Cr ? (G.Cr.st === 2 && G.Cr.haul > 0 ? 7 : G.Cr.st === 1 && G.Cr.land ? 8 : G.Cr.st === 2 && G.Cr.ph === 3 ? 6 : G.Cr.st) : 0, side = cr === 0 || cr === 5 ? craneWaits() || offWaits() : 0, key = S.built * 4096 + S.left + (S.sticks * 32 + S.paper) * 1e9 + (S.now + (G.C.k < S.until ? 4 : 0) + (S.back ? 8 : 0)) * 1e13 + side * 1e15 + cr * 1e16;
    if (key !== G.spKey || S.unfit !== G.spUnfit) { G.spKey = key; G.spUnfit = S.unfit; G.spSaid = ' ' + (HELP[side] || CRSAY[cr] || F.spider.say(S, G.C.k)); }
    return G.spSaid + F.board.line(G.Crew.board); // and who just came aboard
  }
  const WHEEL = { most: 32 }; // the most wheels at one time
  const WH = new Float32Array(16 * WHEEL.most), HAD = new Uint8Array(WHEEL.most); let whn = 0; // WH: the wheels as the renderer takes them (render/draw.wgsl's vsH). HAD: the props whose wheel was on the plane
  function wheelPut(j, kind, r, half, x, y, z, a) { if (whn >= WHEEL.most) return; const o = 16 * whn++; WH[o] = j; WH[o + 1] = kind; WH[o + 2] = r; WH[o + 3] = half; WH[o + 4] = x; WH[o + 5] = y; WH[o + 6] = z; WH[o + 7] = a; }
  function wheelsDraw() { // the wheels, drawn in the world by the renderer (build 216; Tony, 2026-12-24, 01:15: "All kinds of wheels are drawn out of order and pop through." Builds 165 to 215 laid them over the picture). Each hangs on its own joint, so one that a crash takes off flies and lies with it
    // The legs' wheels (build 165), and (build 213) the pale ones of the legs that the float's plane does not have yet. The hamster's wheels are the crew's (proc/crew.js). HAD says here which props have theirs: one at each engine (build 201; Tony, 2026-12-18, 16:27: "Each prop will get a permanent wheel")
    const St = G.St, Sx = G.Sx, f = G.ring ? G.ring.f : null; whn = 0; if (St && Sx && f && G.ring.newest >= 0 && G.T) { const P = St.pos, c = Sx.c, half = F.PHYS.build.gear.width / 2, W = St.wheels || [];
      for (let w = 0; w < W.length; w++) { const j = W[w], sl = F.slide.wheel(j); if (sl < 0) continue; if (sl > 0 || !Sx.gone[j]) { wheelPut(j, 0, St.wheelR, half, 0, 0, 0, 0); continue; } if (!(ghostly() && ((St.fmJ[j] >> G.Sp.form) & 1) !== 0)) continue;
        const Tt = G.T; F.touch.seen(Tt, G.ring, G.fn); const o = Tt.o; if (o < 0) continue; F.touch.turn(Tt, f, o + 20, P[j * 4] - c[0], P[j * 4 + 1] - c[1], P[j * 4 + 2] - c[2]); const x = f[o + 1] + Tt.age * f[o + 4] + Tt.w[0], y = f[o + 2] + Tt.age * f[o + 5] + Tt.w[1], z = Math.max(f[o + 3] + Tt.age * f[o + 6] + Tt.w[2], F.world.heightAt(G.Wn, x, y) + St.wheelR);
        const q = 16 * whn; wheelPut(-1, 2, St.wheelR, half, x, y, z, 0); if (16 * whn > q) for (let t = 0; t < 2; t++) { F.touch.turn(Tt, f, o + 20, t === 0 ? 1 : 0, t === 1 ? 1 : 0, 0); WH[q + 8 + 4 * t] = Tt.w[0]; WH[q + 9 + 4 * t] = Tt.w[1]; WH[q + 10 + 4 * t] = Tt.w[2]; } } // a wheel that is not there yet stands on the ground at its place in the plane
      const n = St.props ? Math.min(St.props.length, HAD.length) : 0;
      for (let t = 0; t < n; t++) { const j = St.props[t].length ? St.props[t][0] : -1; HAD[t] = j >= 0 && (F.grown.wheelAt(St, t, Sx.on, Sx.mrk) || (HAD[t] === 1 && !Sx.on[j] && !Sx.gone[j])) ? 1 : 0; } } // the prop's joint: a fuselage's top chord at its front, or (build 209) the hub in the middle of a boom's front. A nose that breaks off keeps its wheel
    if (whn > 0 || G.R.whn > 0) F.render.wheels(G.R, WH, whn); G.R.across = !!(G.Sp && G.Sp.acr); // build 221: the sticks across bare squares, when the plane has any
  }
  function gunKick(vx, vy, vz, a, b) { if (!G.I.live) return; const t = performance.now(); F.inputs.push(G.I, 25, 0, vx, vy, t); F.inputs.push(G.I, 25, 1, vz, a * 2048 + b, t); } // a shot's kick, for the next step that the CPU records
  const FIREV = new Float32Array(16 * 8000), FAT = [0, 0, 0], fireSend = (s, kind, x, y, z) => F.inputs.insert(G.I, s, kind, x, y, z);
  function fireWatch() { // the fire (proc/fire.js), in this frame's game time: what burns, what it lights, and its sound. The spider waits until it is out
    const Fi = G.Fire; if (!Fi) return; if (!flying() || G.testing || !G.grow || !G.I.live) { if (Fi.step >= 0) F.fire.clear(Fi); return; }
    F.fire.run(Fi, G.C.target, G.C.k, fireSend); const n = F.fire.middle(Fi, FAT); const K = G.Camp, Q = G.Spark, fizz = !n && !!Q && Q.list.length > 0, camp = !n && !fizz && !!K && K.lit > 0; if (n || camp || fizz || Fi.burned) F.hear.burn(n ? Math.min(1, n / 60) : camp || fizz ? 0 : -1, ...(fizz ? Q.at : camp ? K.at : FAT)); Fi.burned = n > 0 || camp || fizz; Fi.many = n; /* the campfire crackles too (proc/camp.js), and a sparkler */ if (n && G.Sp) G.Sp.hold = Math.max(G.Sp.hold || 0, G.C.k + 30);
  }
  const LT = new Float32Array(8), GT = new Float32Array(12);
  function fireLight() { // the light of a fire at night (render/draw.wgsl's lit): the plane's own fire, the campfire, the lantern or a sparkler, whichever throws it farthest, and beside it the light out of the Stirling engine's grate
    const Fi = G.Fire, K = G.Camp, U = G.Lamp, l = U ? F.lamp.reach(U) : 0, a = Fi && Fi.step >= 0 && Fi.on.size ? F.camp.reachOf(Fi.many || 0) : 0, b = K ? F.camp.light(K) : 0; G.R.fire = null; const V = G.Stir, r9 = V ? F.stirling.reach(V) : 0; G.R.grate = null; if (r9 > 0) { for (let i = 0; i < 3; i++) { GT[i] = V.light.at[i]; GT[4 + i] = V.ahead[i]; GT[8 + i] = V.right[i]; } GT[3] = r9; G.R.grate = GT; } const near = Math.max(K ? K.view.u : 0, r9 > 0 ? F.stirling.CLOSE * V.light.u : 0); G.R.close = near; LT[4] = G.C.target % 1000; G.R.clock = LT[4]; const Sp9 = G.Spark, s9 = Sp9 ? F.sparkler.reach(Sp9) : 0; if (s9 > 0 && s9 > a && s9 > b && s9 >= l) { for (let i = 0; i < 3; i++) LT[i] = Sp9.at[i]; LT[3] = s9; G.R.fire = LT; G.R.close = Math.max(near, F.sparkler.CLOSE * Sp9.u); return; } if (l > a && l > b) { for (let i = 0; i < 3; i++) LT[i] = U.at[i]; LT[3] = l; G.R.fire = LT; G.R.close = Math.max(near, F.lamp.CLOSE * U.u); return; } if (!(a > 0 || b > 0)) return; const late = a > b ? Math.max(0, G.fn[F.FN.seen] / F.TIME.rate + (G.T ? G.T.age : 0) - Fi.step / F.TIME.rate) : 0, r = G.ring, o = r.newest >= 0 ? F.ring.at(r, r.newest) : -1;
    for (let i = 0; i < 3; i++) LT[i] = a > b ? FAT[i] + (o >= 0 ? late * r.f[o + 4 + i] : 0) : K.at[i]; if (!(a > b)) LT[2] += 0.055; LT[3] = Math.max(a, b); G.R.fire = LT; }
  const POSTS = {}, STAY = {}, PLACE = [0, 0, 0]; let campT = NaN;
  function campWatch(dt0) { // the campfire (proc/camp.js): who may leave his post on the plane, and what calls them back: the throttle, a bird that fights, or a fire on the plane. A gun that nobody is at stays as it is
    const K = G.Camp, W = G.Crew, B = W.board, list = G.Gun.list, C = W.chris, id = (N) => N.id, busy = B.jump.job ? F.jump.lemming(B) : null; F.gunner.team.aboard(G.Gun, F.board.there(B), B.lost); for (const k in POSTS) delete POSTS[k]; if (C.j >= 0 && !C.way && !C.hop && C.goal < 0) POSTS.chris = C.at.slice();
    for (const M of B.list) if ((STAY[M.id] = !!M.on && M !== busy && !(M.id === 'sister' && B.nun.job)) && M.came && M.j >= 0 && !M.hop) POSTS[M.id] = F.crew.world(W, M.p, 0, [0, 0, 1], PLACE).slice(); for (const N of list) if (N.seat && !N.run && !(N.fuse >= 0) && (!N.who || (POSTS[id(N)] && N.seat.g))) POSTS[id(N)] = [N.at[0], N.at[1], N.at[2] - 0.034];
    F.camp.tick(K, dt0 > 0 && dt0 < 1 ? dt0 : 0, !(dt0 >= 0 && dt0 < 1), W, G.Sx, G.Wn, { rest: CX.rest, bird: CX.bird || (!!G.Fire && G.Fire.on.size > 0), go: F.keeper.top(G.K) > 0.01 || !!(F.story && (F.story.on() || F.story.hails())), engines: F.keeper.top(G.K) > 0.01, night: F.render.nightOf(G.R), eye: F.nav.eye, posts: POSTS, stay: STAY, form: G.Sp ? G.Sp.form : 0, sees: F.nav.sees() }); W.out = F.camp.away(K, 'chris'); W.gone = F.camp.away(K, 'charlotte'); W.call = !!F.story && F.story.calls(); B.nun.out = F.camp.away(K, 'sister'); if (B.nun.out) K.who.get('sister').veil = B.nun.veil.on; for (const N of list) N.away = F.camp.away(K, id(N)); for (const M of B.list) M.out = F.camp.away(K, M.id); K.v = Math.max(0, B.lost - 1); }
  function blastHere(b, V) { // a rocket's cracker went off (proc/rocket.js). Is it near enough to our own plane? Then the next read of the places, some steps on, puts it where the plane was beside it
    const Fi = G.Fire, r = G.ring, a = r.newest >= 0 ? F.ring.at(r, r.newest) : -1; if (!Fi || a < 0 || !G.I.live) return; if (b.on !== 'wing' && Math.hypot(b.p[0] - r.f[a + 1], b.p[1] - r.f[a + 2], b.p[2] - r.f[a + 3]) > reachNow() + F.rocket.way(b.W) / F.fire.PEEL) return; const t0 = G.C.target, v = [V[0], V[1], V[2]];
    Fi.wait = () => { const d = Fi.step / F.TIME.rate - t0, p = b.p.map((x, i) => x + d * v[i]); let n = -1, m = 1e9; for (let q = 0; q < Fi.m; q++) if (Fi.has[q]) { const l = Math.hypot(Fi.c[3 * q] - p[0], Fi.c[3 * q + 1] - p[1], Fi.c[3 * q + 2] - p[2]); if (l < m) { m = l; n = q; } } if (n < 0) return; for (let i = 0; i < 3; i++) if (!(Math.abs(Fi.v[3 * n + i]) > 0)) Fi.v[3 * n + i] = v[i]; F.fire.burst(Fi, n, [0, 1, 2].map((i) => p[i] - Fi.c[3 * n + i]), b.W, G.C.k, fireSend); }; }
  function rayAt(x, y) { const e = F.nav.eye, W = G.canvas.clientWidth, Hh = G.canvas.clientHeight, f = [e[3] - e[0], e[4] - e[1], e[5] - e[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1, r = [f[1], -f[0], 0], rl = Math.hypot(r[0], r[1]) || 1; for (let i = 0; i < 3; i++) { f[i] /= fl; r[i] /= rl; } const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], t = Math.tan(e[6] / 2), a = (2 * x / W - 1) * t * e[7], b = (1 - 2 * y / Hh) * t, w = [0, 1, 2].map((i) => f[i] + a * r[i] + b * u[i]), l = Math.hypot(w[0], w[1], w[2]); return w.map((q) => q / l); }
  function fireTap(x, y) { // the fire's test page alone (firelab/): a tap on the plane lights the part there, or lets a firecracker go off
    const Fi = G.Fire; if (!Fi || !Fi.lab || !flying() || Fi.step < 0) return false; const w = rayAt(x, y), p = F.fire.pick(Fi, F.nav.eye, w, Math.max(0, G.fn[F.FN.seen] / F.TIME.rate + G.T.age - Fi.step / F.TIME.rate)); if (p < 0) return false; if (Fi.lab === 'match') F.fire.light(Fi, p); else F.fire.burst(Fi, p, w.map((q) => -0.02 * q), F.PHYS.cracker, G.C.k, fireSend); return true;
  }
  function gunDraw() { // the first gun (proc/gunner.js): the critter aims and fires and his shots fly in this frame's game time, then the strokes of all that go to the renderer. In a cruise of the game alone, and not in the accept test
    const N = G.Gun; if (!N) return; if (!flying() || G.testing || !G.grow || G.ring.newest < 0 || !G.T) { if (N.n > 0 || N.S.list.length) { F.gunner.team.clear(N); } const W = G.Crew; if (G.Camp) F.camp.quit(G.Camp); F.crew.stand(W, HAD, G.K[0] === 0); F.render.strokes(G.R, W.v, F.crew.strokes(W, N.v, 0, F.nav.eye, F.opts.O.pip)); return; } // at home and in the accept test: the wheels alone
    F.touch.seen(G.T, G.ring, G.fn); if (G.T.o < 0) return; const s = G.fn[F.FN.seen], now = (s >= 0 && F.ring.has(G.ring, s) ? s : G.ring.newest) / F.TIME.rate + G.T.age; F.gunner.team.flock(N, BW.flying && G.arena !== 1 ? BW : null, /* (build 267: he holds his fire in the combat test's single fights) */ Math.max(0, Math.min(0.1, now - BW.t))); for (const q of N.list) q.hush = F.birds.S.hush; F.gunner.team.tick(N, G.C.target, G.Wn, G.Sx, G.ring.f, G.T.o, G.T.age, gunKick); F.popper.tick(G.Pop, G.C.target, N.list, G.ring.f.subarray(G.T.o + 4, G.T.o + 7), POP); F.sparkler.tick(G.Spark, G.C.target, N.list, [G.ring.f[G.T.o + 4], G.ring.f[G.T.o + 5], G.ring.f[G.T.o + 6]], SPARK); F.bottlecap.tick(G.Cap, G.C.target, N.list, [G.ring.f[G.T.o + 4], G.ring.f[G.T.o + 5], G.ring.f[G.T.o + 6]], CAPS);
    const W = G.Crew; W.hush = F.birds.S.hush; F.crew.tick(W, G.C.target, G.K, G.Sx, G.ring.f, G.T.o, G.T.age, HAD, (G.St.places || (G.St.places = F.grown.places(G.St))).of, F.keeper.windsLow(G.K, G.Wn, G.ring, G.C.k), G.Wn.grow ? G.Wn.grow.motor : null, G.Sp, G.Cr && F.crane.busy(G.Cr) && G.Cr.grown > 0 ? G.Cr.at : G.Sg && F.snag.live(G.Sg) && !G.Sp.quick && G.K[F.sling.ON] === 1 ? G.Sg.at : null, comings()); F.suds.tick(G.Suds, G.C.target, N.spots, gunWhole, G.Wn.pk.guns, G.ring.f, G.T.o, G.T.age, G.Sx.c, G.Sp ? G.Sp.form : 0); if (G.Suds.said) soapSays(G.Suds.said); LE.night = F.render.nightOf(G.R); LE.rest = CX.rest; LE.sticks = F.opts.O.limits ? G.Wn.pk.sticks : Infinity; F.lamp.tick(G.Lamp, G.C.target, N.spots, gunWhole, G.Sx.on, G.ring.f, G.T.o, G.T.age, G.Sx.c, LE); if (G.Lamp.said) F.cardgame.tell('No sticks are left, so the lantern goes out.'); F.stirling.tick(G.Stir, G.C.target, N.spots, gunWhole, G.ring.f, G.T.o, G.T.age, G.Sx.c, LE); if (G.Stir.said) stirSays(G.Stir.said); F.owl.tick(G.Owl, G.C.target, N.spots, gunWhole); F.tape.tick(G.Tape, G.C.target, N.spots, gunWhole, F.render.nightOf(G.R)); F.gearhook.tick(G.Hook, G.C.target, N.spots, gunWhole, G.Sx.on); F.pins.tick(G.Pins, N.spots, gunWhole, G.Sx.on); F.hawkkite.tick(G.Kite, G.C.target, N.spots, gunWhole, G.ring.f, G.T.o); tipsGo(); F.glueboard.tick(G.Glue, N.spots, gunWhole); if (G.Fire && G.Fire.doused) { G.Fire.doused = false; F.cardgame.tell('The bubbles put the fire out.'); } campWatch(G.C.target - campT); campT = G.C.target; critters(0, F.nav.eye); // and the crew, with his strokes, and the soap bubbles
  }
  const LE = { night: 0, rest: false, sticks: 0, burn: () => { LE.sticks--; if (G.I.live) CW.pay(-1, 0, 0); }, wind: (x) => { if (G.I.live) F.inputs.push(G.I, 52, x, 0, 0, performance.now()); }, full: () => !!G.Wn.grow && F.keeper.bits(G.K[F.keeper.EM]) > 0 && F.keeper.lowest(G.K, G.Wn.grow.motor) < 0 }; // the surroundings of the candle lantern (proc/lamp.js) and the Stirling engine (proc/stirling.js): how they burn a stick, how the engine winds, and whether all bands are full
  const CX = { rest: false, props: 0, bird: false, near: false, wind: 0, birds: null, stock: 0, grip: (b) => F.birds.gripAt(BW, b.aim), blow: (b, at, push) => F.birds.hit(BW, b.id, at, push), cut: (b, i, push) => F.birds.cut(BW, b.id, i, push), blows: null, hits: () => F.birds.blows(BW), slow: (x) => F.slowmo.ask(G.Sm, G.C, x), lead: () => F.birds.lead(BW), guard: (e) => F.birds.guard(e), foil: (e) => F.birds.foil(BW, e), ground: (x, y) => BW.ground(x, y), V: null, right: null, ahead: null, /* what a lemming on his jump asks and does (proc/jump.js) */ lift: (s) => F.leave.lift(G.V, s, G.I, G.E.n, G.fn, G.C.k), take: (s) => { if (!G.I.live) return false; F.inputs.push(G.I, 8, G.St.nS + s, 0, 0, performance.now()); return true; }, // what Sister does (proc/sister.js): her blows, the sheet that she picks up, and the one that she takes off the plane
    sheets: { ready: false, list: [], ask: function () { // the page reads once at a stop where the loose sheets lie: 6 vec4s a square (particle/frame.wgsl's pap), and kind 10 is one that rests on the ground
      const T = this, E = G.E, gen = G.gen, dev = G.gpu.dev, size = 96 * G.St.nQ; T.ready = false; T.list = []; if (!(size > 0)) { T.ready = true; return; } const buf = dev.createBuffer({ size: size, usage: 1 | 8 }), enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(E.buf.pap, 0, buf, 0, size); dev.queue.submit([enc.finish()]); // (1 | 8: MAP_READ | COPY_DST)
      buf.mapAsync(1).then(function () { if (gen === G.gen) { const f = new Float32Array(buf.getMappedRange()); for (let s = 0; s < G.St.nQ; s++) if (Math.round(f[24 * s + 3]) === 10) T.list.push({ s: s, j: G.St.sq[8 * s], o: [f[24 * s], f[24 * s + 1], f[24 * s + 2]], gone: false }); T.ready = true; } buf.destroy(); }, function () {}); } } };
  function comings() { // what the crew's boarding goes by in this frame (proc/board.js): the plane at rest, its props, a bird that is no crow and does not leave, the ground or a tree near, and the plane's speed
    const o = G.T.o, f = G.ring.f, x = f[o + 1], y = f[o + 2], z = f[o + 3], A = F.board.BD; CX.rest = F.keeper.resting(G.K, G.Wn); CX.props = F.keeper.bits(G.K[F.keeper.EM]); CX.bird = false; if (BW.flying) for (const b of F.birds.S.list) if (b.kind !== 'crow' && b.st !== 'leave' && b.st !== 'fall') { CX.bird = true; break; } CX.birds = BW.flying && G.arena !== 1 ? F.birds.S.list : null; /* (build 385: she holds back in the combat test's single fights, as the guns do. Tony's log of build 382: Sister struck a pelican and a woodpecker until they let go, so their rounds read as wrong) */ CX.hush = F.birds.S.hush; CX.blows = BW.flying && !G.arena ? CX.hits : null; CX.V = BW.V; CX.right = BW.right; CX.ahead = BW.ahead; CX.stock = G.Wn.pk ? G.Wn.pk.paper : 0;
    CX.near = z - F.world.heightAt(G.Wn, x, y) <= F.PHYS.hamster.groundH || (!!G.Wn.wood && G.Wn.wood.top(x, y, A.near) > z - A.high); CX.wind = Math.hypot(f[o + 4], f[o + 5], f[o + 6]); return CX;
  }
  const NUN = { t: 0, act: 'rest', veil: 0, tired: 0, tool: 0, sheet: 0, u: 0 }; function nunAt(B) { const U = G.Tow, M = B.list.find((q) => q.id === 'sister'), N = B.nun; if (!U || !U.g || !U.s || U.s.k < 0 || !M || !M.on || !M.came || M.out || M.hop || N.job || N.out) return null; NUN.t = M.clock; NUN.veil = N.veil.on ? 1 : 0; NUN.tired = N.tired ? 1 : 0; return NUN; } // Sister at the grapple (proc/tow.js), while nothing else calls her
  function critters(v, eye) { // the strokes of Pip and the crew as the eye of the view v sees them (0 the big picture, 1 the small viewport while it looks at a face), or none
    const N = G.Gun, W = G.Crew, look = F.opts.O.pip; if (!eye || !N || (v && !(G.R.un > 0))) { F.render.strokes(G.R, null, 0, v); return; } F.streak.see(F.nav.eye[6], G.canvas.width, G.canvas.height); const n = F.gunner.team.strokes(N, eye, look); F.board.lend(W.board, F.gunner.team.manned(N).concat(nunAt(W.board) ? ['sister'] : [])); F.crew.strokes(W, N.v, n, eye, look, v); F.camp.strokes(G.Camp, W, G.Wn, eye, look, (p, f, run) => F.gunner.guest(N.list[0], W, eye, p, f, run, look)); if (F.first) F.first.strokes(W, eye); if (F.story) F.story.strokes(W, eye, look, (p, f, run) => F.gunner.guest(N.list[0], W, eye, p, f, run, look)); let n2 = F.suds.strokes(G.Suds, W, N.spots, G.Sx.mrk, G.Sx.on, look), q = W.v; F.lamp.strokes(G.Lamp, W, G.Sx.on); F.stirling.strokes(G.Stir, W, N.spots, look); F.owl.strokes(G.Owl, W, look); n2 = F.tape.strokes(G.Tape, W, look); F.gearhook.strokes(G.Hook, W, look, F.birds.tipOf); n2 = F.pins.strokes(G.Pins, W, look); n2 = F.glueboard.strokes(G.Glue, W, look); n2 = F.hawkkite.strokes(G.Kite, W, look); n2 = F.popper.strokes(G.Pop, W); n2 = F.sparkler.strokes(G.Spark, W, F.render.nightOf(G.R)); n2 = F.bottlecap.strokes(G.Cap, W, N.S); n2 = F.soap.strokes(G.Cap, W, N.S); n2 = F.towlook.strokes(G.Tow, W, look, nunAt(W.board), 0); if (G.Fire.on.size || G.Fire.steam.size) { q = FIREV; q.set(W.v.subarray(0, 16 * n2)); n2 = F.fire.strokes(G.Fire, q, n2, W.turn, Math.max(0, G.fn[F.FN.seen] / F.TIME.rate + G.T.age - G.Fire.step / F.TIME.rate)); } F.render.strokes(G.R, q, n2, v); } // and the flames of the fire

  function gunnerAt(out) { const N = G.Gun && G.Gun.list[0]; if (!N || !N.seat || !flying()) return false; if (F.camp.where(G.Camp, 'pip', out)) return true; for (let i = 0; i < 3; i++) out[i] = N.at[i]; return true; } // his hands' place in the world (m), for the small viewport
  const SOAP = { on: ['Bubbles cover the ', '. Its paper gets wet and heavy.'], off: ['The bubbles stop, and the ', ' dries.'], empty: ['The soap is used up. The cap fills while the ', ' dries.'] }, soapSays = (w) => F.cardgame.tell(SOAP[w].join(G.Suds.at[0] === 's' ? 'tail' : 'wing'));
  const STIR = { on: 'The Stirling engine runs. It burns a stick every ' + F.PHYS.guns.stirling.stick + ' s and winds the emptiest band.', off: 'The Stirling engine stops.', dry: 'No sticks are left, so the Stirling engine goes out.', full: 'The bands are full. Tap the Stirling engine to save your sticks.' }, stirSays = (w) => F.cardgame.tell(STIR[w]);
  const TW = [0, 0, 0];
  function gunTap(x, y) { // a tap at (x, y) on the screen (CSS px) that took no pickup: on him it sends him to the wing or back, off the plane it is his target
    const N = G.Gun, e = F.nav.eye, W = G.canvas.clientWidth, Hh = G.canvas.clientHeight; if (!N || !N.list.some((e) => e.seat) || !G.grow) return;
    const f = [e[3] - e[0], e[4] - e[1], e[5] - e[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1, r = [f[1], -f[0], 0], rl = Math.hypot(r[0], r[1]) || 1; for (let i = 0; i < 3; i++) { f[i] /= fl; r[i] /= rl; } const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], t = Math.tan(e[6] / 2), a = (2 * x / W - 1) * t * e[7], b = (1 - 2 * y / Hh) * t;
    let l = 0; for (let i = 0; i < 3; i++) { TW[i] = f[i] + a * r[i] + b * u[i]; l += TW[i] * TW[i]; } l = Math.sqrt(l); for (let i = 0; i < 3; i++) TW[i] /= l; { const q = F.suds.pick(G.Suds.list.concat(G.Stir.list), e, TW, 24 * 2 * t / Hh); if (q) { if (G.Suds.list.includes(q)) soapSays(F.suds.flip(G.Suds, q)); else stirSays(F.stirling.flip(G.Stir, q)); G.T.tap[4] = -1; return; } } if (F.gunner.team.send(N, e, TW, 48 * t / Hh)) { G.T.tap[4] = -1; return; } // (24 px round him; and it is no first tap of a cut)
    if (!isFinite(F.touch.cutPlace(G.T, x, y, W, Hh, F.nav.vp, G.ring, G.fn))) F.gunner.team.tap(N, e, TW, G.Wn); // (a number: the tap is on the plane)
  }
  const GL = new Float32Array(4 * 2 * 96), GK = new Int32Array(256), GW3 = new Float64Array(3); // build 213: the points of the ghosts' lines (up to 96 wires), the wires' numbers, a place
  function ghostly() { return !!G.Fl && !!G.Sp && !!G.K && G.K[42] > 0; }
  function ghostLines() { // build 213 (Tony, 2026-12-22, 20:11: "Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped"): while the float carries the plane,
    // each wire of the legs that is not on it yet shows as a pale line at its place in the plane, as this frame shows the plane. Its wheel or its pin stands on the ground while the plane comes up over it
    let n = 0; if (ghostly() && G.ring.newest >= 0) {
      const St = G.St, P = St.pos, Tt = G.T, f = G.ring.f, c = G.Sx.c; F.touch.seen(Tt, G.ring, G.fn); const o = Tt.o, m = Math.min(F.float.missing(G.Fl, G.Sp, GK), GL.length / 8), a = 0.6 * G.K[43];
      for (let i = 0; i < m; i++) for (let e = 0; e < 2; e++) { const j = St.lnk[GK[i] * 4 + e], g = St.gearKind[j]; F.touch.turn(Tt, f, o + 20, P[j * 4] - c[0], P[j * 4 + 1] - c[1], P[j * 4 + 2] - c[2]);
        for (let d = 0; d < 3; d++) GW3[d] = f[o + 1 + d] + Tt.age * f[o + 4 + d] + Tt.w[d]; if (g) { const z = F.world.heightAt(G.Wn, GW3[0], GW3[1]) + (g === 1 ? St.wheelR : 0.001); if (GW3[2] < z + 0.08) GW3[2] = z; } GL[n * 4] = GW3[0]; GL[n * 4 + 1] = GW3[1]; GL[n * 4 + 2] = GW3[2]; GL[n * 4 + 3] = a; n++; }
    }
    if (n > 0 || G.R.hn > 0) F.render.ghosts(G.R, GL, n);
  }
  function craneView() { // build 214: the eye steps back for the crane (proc/rig.js's scene)
    let on = 0; if (G.Cr && G.Cr.st > 0 && G.ring.newest >= 0 && flying()) { const o = F.ring.at(G.ring, G.ring.newest), f = G.ring.f; WQ[0] = f[o + 1]; WQ[1] = f[o + 2]; WQ[2] = f[o + 3]; const v = F.crane.view(G.Cr, WQ); on = v[0]; if (on) F.rig.scene(1, v[1], v[2], v[3], v[4], v[5]); } if (!on) F.rig.scene(0, 0, 0, 0, 0, 0);
  }
  const RN = { ver: -1, r: 1 }, SK = { t: F.render.SKY0 }; // SK: the sky's time (s; build 216): the time that the page draws, so a page in the background keeps its hour
  function reachNow() { const Sx = G.Sx, St = G.St; if (!Sx || RN.ver === Sx.ver) return RN.r; RN.ver = Sx.ver; let m = 0; for (let i = 0; i < St.n; i++) if (Sx.on[i]) m = Math.max(m, Math.hypot(St.pos[i * 4] - Sx.c[0], St.pos[i * 4 + 1] - Sx.c[1], St.pos[i * 4 + 2] - Sx.c[2])); RN.r = Math.max(0.1, m) + 0.06; return RN.r; } // build 216: how far the plane as it stands reaches from its middle (m), with some centimeters for the view's guess of its place
  const WB = { ver: -1, n: 0, j: new Int32Array(2 * F.spider.STRANDS) }; // build 218: the strands of the spider's webs, as pairs of joints, for the version of her copy that they hold for
  function craneLines() { // build 214 (Tony, 2026-12-22, 21:04: "The spider builds a crane nearby, lifts and winches it over"): the crane as this frame shows it, with its string and the strands on the plane's own joints
    let n = 0; if (G.Cr && G.Cr.st > 0 && G.ring.newest >= 0) { const Tt = G.T; F.touch.seen(Tt, G.ring, G.fn); n = F.crane.lines(G.Cr, G.K, G.ring.f, Tt.o, Tt.age, G.Sx); }
    const pull = G.Sp && G.Cr ? (G.K[42] === 1 && G.Sp.reel ? 1 : G.Sp.wb.on ? 2 : 0) : 0; if (pull) { // 2 (build 231): her webs in the air. build 218 (Tony, 2026-12-23, 19:54: "It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff."): the webs that pull what is bent or broke off back to its place, from the sound part of the plane
      if (WB.ver !== G.Sp.ver || WB.pull !== pull) { WB.ver = G.Sp.ver; WB.pull = pull; WB.n = F.spider.webbing(G.Sp, WB.j); } const v = G.Cr.v, a = 4 + 0.8 * (pull === 1 ? G.K[43] : 1);
      for (let i = 0; i < 2 * WB.n && 4 * n + 4 <= v.length; i++) { v[n * 4] = WB.j[i]; v[n * 4 + 1] = 0; v[n * 4 + 2] = 0; v[n * 4 + 3] = a; n++; }
    }
    if (G.Sg && G.Cr && flying() && !F.crane.hauls(G.Cr)) n = F.snag.lines(G.Sg, G.K, G.Cr, G.Cr.v, n); // her string in a tree
    if (G.Cr && G.Sx && flying()) n = F.slide.lines(G.Cr.v, n, G.Sx.on); // build 292: the threads of the crank in the wing
    if (n > 0 || G.R.cn > 0) F.render.crane(G.R, G.Cr.v, n);
  }
  const WQ = new Float64Array(3);

  const PKR = { pend: [], eng: -1, had: 0, offAt: 0, ver: -1, free: false, mag: new Map(), n: 0, x: new Float64Array(64), y: new Float64Array(64), c: new Int32Array(64), cells: new Int32Array(2), pt: new Float64Array(3), tap: 44, gift: new Map(), hang: new Float64Array(3) }; // build 203: the band
  // pickups on the page (build 204: of bands, sticks and paper): the takes sent and not yet taken, the engines (their places as bits) that the steps know or will know (-1: none sent in this flight), had the engines' places on the plane at the last look and the structure's version that gave it, the
  // magnet's chases, the markers shown (their places on the screen and their cells), and a tap's reach (px: build 94's)
  function pickForget() { PKR.pend.length = 0; PKR.eng = -1; PKR.had = 0; PKR.offAt = 0; PKR.mag.clear(); PKR.gift.clear(); } // no cruise, or a flight that went back to a snapshot
  function pickOn() { const Wn = G.Wn, gl = Wn && Wn.grow ? Wn.grow.glide : null; return !!(Wn && Wn.pk && gl && gl.valley && flying() && G.ring && G.ring.newest >= 0); } // a cruise in the valley
  function giftOf(c) { // build 225 (Tony, 2026-12-24, 17:55: "be generous at first with the drips."): what the pickup in cell c holds (proc/pickups.js's gift), decided once, when it first shows. Only while the player's count is one engine: what is missing for the second one comes first
    let g = PKR.gift.get(c); if (g !== undefined) return g; g = 0; const S = G.Sp, pk = G.Wn.pk;
    if (!G.testing && S && S.pk && G.grow && (G.rankWant || pk.rank) === 1 && G.T && G.T.o >= 0 && !rankMay()) { const f = G.ring.f, o = G.T.o, V = G.Wn.Wd.valley, now = F.pickups.cellOf(F.valley.station(V, f[o + 1], f[o + 2])), H = PKR.hang; H.fill(0);
      for (const [q, w] of PKR.gift) if (q >= now && !F.pickups.taken(pk, q)) { const k = F.pickups.kindOf(V, q, w); if (k < 3) H[F.pickups.GIFT.ask[k]] += F.pickups.sizeOf(V, q, w); } g = F.pickups.gift(V, c, S.ask, H); }
    PKR.gift.set(c, g); return g;
  }
  function pickSend(c, m) { // a take of the pickup in cell c: once, as an input (kind 13) at the next step to record, and its marker pops at once (m: the magnet's chase that arrived)
    if (PKR.pend.indexOf(c) >= 0) return; PKR.pend.push(c); F.inputs.push(G.I, 13, c, giftOf(c), 0, performance.now());
    if (m && G.el.pkBox && G.T && G.canvas) { F.touch.screen(G.T, F.nav.vp, m.x, m.y, m.z, G.canvas.clientWidth, G.canvas.clientHeight); if (G.T.s[2] > 1e-6) for (let i = 0; i < PKR.n; i++) if (PKR.c[i] === c) { PKR.x[i] = G.T.s[0]; PKR.y[i] = G.T.s[1]; } } // the arrival's place
    for (let i = 0; i < PKR.n; i++) if (PKR.c[i] === c && G.el.pkBox) { const e = document.createElement('div'); e.className = G.el.pks[i].className + ' pop'; e.style.transform = 'translate(' + PKR.x[i].toFixed(1) + 'px,' + PKR.y[i].toFixed(1) + 'px)'; const b = document.createElement('b'); b.style.transform = G.el.pks[i].firstChild.style.transform; const ii = document.createElement('i'), u = document.createElement('u'); u.textContent = G.el.pks[i].firstChild.lastChild.textContent; b.appendChild(ii); b.appendChild(u); e.appendChild(b); G.el.pkBox.appendChild(e); setTimeout(function () { e.remove(); }, 400); break; }
  }
  function pickWatch() { // build 203: the magnet (Tony, 20:10: "a little magnet power on by default, coming near they will chase you accelerating"): a band pickup within PICK.mag of the plane's
    // middle, as the frame shows it, chases it (proc/pickups.js's chase, in the frame's game time), and its arrival is a take, sent once. And the engines on the plane that pull, as the newest read
    // of the structure has them: a change goes to the steps as an input (kind 14), once, for the pool's split (proc/keeper.js's pool)
    if (!pickOn() || !G.I.live) { if (!pickOn()) pickForget(); return; }
    const pk = G.Wn.pk;
    for (let i = PKR.pend.length - 1; i >= 0; i--) if (F.pickups.taken(pk, PKR.pend[i])) PKR.pend.splice(i, 1); // the takes that the steps took
    const free = F.opts.free(G);
    if (PKR.eng < 0 || PKR.ver !== G.Sx.ver || PKR.free !== free) { PKR.ver = G.Sx.ver; PKR.free = free; const m = F.grown.mask(G.St, G.Sx.on, G.Sx.mrk), n = F.keeper.bits(m), en = G.Gr.fly.endless, least = free && n > 0 && en.length ? en[Math.min(n, en.length) - 1] : 0; if (m !== PKR.eng || least > pk.bands) { if (PKR.eng >= 0 || m !== G.K[F.keeper.EM] || least > pk.bands) F.inputs.push(G.I, 14, m, least, 0, performance.now()); PKR.eng = m; } } // (build 215: the engines by their places) // build 206: with the part limits off, the pool holds the bands of endless flight at the least
    { const n = F.grown.fitted(G.St, G.Sx.on), had = PKR.had; PKR.had = n; if (F.keeper.spent(G.K, G.Wn, had, n) && ((had > 0 && n === 0) || G.C.k >= PKR.offAt)) { PKR.offAt = G.C.k + 60; F.inputs.push(G.I, 10, 0, 0, 0, performance.now()); F.inputs.push(G.I, 10, 1, 1, 0, performance.now()); } } // build 222: with no engine left all throttles go off, as inputs of the player's own kind (the big throttle to its bottom, and its switch). offAt: once a second at the most, until the steps have them
    const Tt = G.T; if (!Tt) return; F.touch.seen(Tt, G.ring, G.fn); const o = Tt.o; if (o < 0) return;
    const f = G.ring.f, bx = f[o + 1] + Tt.age * f[o + 4], by = f[o + 2] + Tt.age * f[o + 5], bz = f[o + 3] + Tt.age * f[o + 6], V = G.Wn.Wd.valley, R = F.pickups.PICK.mag, pt = PKR.pt, dt = G.C.paused ? 0 : G.fn[F.FN.dt] * G.fn[F.FN.scale]; // dt: the frame's game time (its real time by the clock's scale: the slow motion and the game's speed)
    F.pickups.cells(V, bx, by, R, PKR.cells);
    for (let c = PKR.cells[0]; c <= PKR.cells[1]; c++) { if (PKR.mag.has(c) || F.pickups.taken(pk, c) || PKR.pend.indexOf(c) >= 0 || !F.pickups.at(V, c, pt)) continue; if (Math.hypot(pt[0] - bx, pt[1] - by, pt[2] - bz) <= R) PKR.mag.set(c, { x: pt[0], y: pt[1], z: pt[2], sp: 0 }); } // a chase starts from rest
    for (const [c, m] of PKR.mag) { if (F.pickups.taken(pk, c)) { PKR.mag.delete(c); continue; } if (dt > 0 && F.pickups.chase(m, bx, by, bz, dt)) { PKR.mag.delete(c); pickSend(c, m); } }
  }
  const KINDS = ['pick', 'pick st', 'pick pa', 'pick bl']; // build 204: the markers' classes by what a pickup holds: bands, sticks, paper
  function pickShow() { // build 203: the band pickups' markers (shell.html's .pick: Tony's band, his sheet's 2,2, with its count), each within 60 m of the plane as the newest frame shows it (a chase where it is now),
    // larger as it nears (its radius 240 px over its distance in m, from 7 to 16 px: build 94's).
    const el = G.el; if (!el.pkBox) return;
    let n = 0; const Tt = G.T;
    if (!G.testing && pickOn() && Tt) { F.touch.seen(Tt, G.ring, G.fn); const o = Tt.o;
      if (o >= 0) { const f = G.ring.f, bx = f[o + 1] + Tt.age * f[o + 4], by = f[o + 2] + Tt.age * f[o + 5], bz = f[o + 3] + Tt.age * f[o + 6], W = G.canvas.clientWidth, Hh = G.canvas.clientHeight, V = G.Wn.Wd.valley, pk = G.Wn.pk, R = F.pickups.PICK.reach, pt = PKR.pt;
        F.pickups.cells(V, bx, by, R, PKR.cells);
        for (let c = PKR.cells[0]; c <= PKR.cells[1] && n < PKR.c.length; c++) {
          if (F.pickups.taken(pk, c) || PKR.pend.indexOf(c) >= 0 || !F.pickups.at(V, c, pt)) continue;
          const mg = PKR.mag.get(c); if (mg) { pt[0] = mg.x; pt[1] = mg.y; pt[2] = mg.z; } // a chase: where it is now
          const d = Math.hypot(pt[0] - bx, pt[1] - by, pt[2] - bz); if (d > R) continue;
          F.touch.screen(Tt, F.nav.vp, pt[0], pt[1], pt[2], W, Hh); const sx = Tt.s[0], sy = Tt.s[1]; if (Tt.s[2] <= 1e-6 || sx < -20 || sx > W + 20 || sy < -20 || sy > Hh + 20) continue;
          while (el.pks.length <= n) { const e = document.createElement('div'); e.className = 'pick'; e.hidden = true; const b = document.createElement('b'), ii = document.createElement('i'), u = document.createElement('u'); b.appendChild(ii); b.appendChild(u); e.appendChild(b); el.pkBox.appendChild(e); el.pks.push(e); } // i: Tony's band (his sheet's 2,2), u: its count
          const e = el.pks[n], r = Math.max(7, Math.min(16, 240 / Math.max(d, 1))), g = giftOf(c), z = String(F.pickups.sizeOf(V, c, g)), cl = KINDS[F.pickups.kindOf(V, c, g)]; if (e.className !== cl) e.className = cl; e.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)'; e.firstChild.style.transform = 'scale(' + (r / 16).toFixed(3) + ')'; if (e.firstChild.lastChild.textContent !== z) e.firstChild.lastChild.textContent = z; if (e.hidden) e.hidden = false;
          PKR.x[n] = sx; PKR.y[n] = sy; PKR.c[n] = c; n++; } } }
    for (let i = n; i < el.pks.length; i++) if (!el.pks[i].hidden) el.pks[i].hidden = true;
    PKR.n = n;
  }
  function wound() { // build 421 (Tony, 2026-12-31: "The rubber band top left should bead up like a tight spun band up with total engine charge"): the charge of all engines together, 1 with a full band on each one that stands (2 at the most). At home it is the full one of the next start
    const K = G.K, KP = F.keeper, mo = G.Wn && G.Wn.grow ? G.Wn.grow.motor : null; if (!mo || !flying()) return 1; let c = 0, n = 0; for (let e = 0; e < KP.NE; e++) if ((K[KP.EM] >> e) & 1) { c += F.motor.charge(mo, K[KP.ET + e]); n++; } return n ? c / n : 0;
  }
  function poolShow() { // build 260 (Tony, 2026-12-26: "all into one beautiful drawn look"): what the instruments show of the pools and the engines (render/dials.js's P): the bands, the engines that stand and the ones that the player wants, the sticks and the squares on board with what each further engine takes (proc/spider.js's ladder), and what she does now.
    // Builds 203 to 258 had the bands' circle, the counters with a line of words, and the rank's buttons, each on its own
    const D = F.dials.P, S = G.Sp, pk = G.Wn ? G.Wn.pk : null, on = !G.testing && !!S && !!pk && G.grow, fly = on && !!S.pk && pickOn(); D.on = fly; D.eng = 0; D.want = 0; if (!on) return; if (G.rankWant === pk.rank) G.rankWant = 0; // at home the wing shows the engines that the player asks for, and no pool
    const K = F.keeper, r = G.rankWant || pk.rank, most = F.spider.ranks(G.St), more = G.St.forms > 1, go = rankMay(), W = F.spider.ladder(S), own = S.k < S.until, d = fly ? F.spider.doing(S) : ''; D.bands = fly ? pk.bands : 0; D.eng = flying() ? pk.eng : r; D.want = r; D.can = more && r < most && go; D.low = more && r > 1; D.ready = D.can && flying() && r === pk.rank && S.offer > 0 && S.ready; D.all = S.all;
    D.have[0] = own ? pk.paper : S.full[1]; D.have[1] = own ? pk.sticks : S.full[0]; D.steps = W.steps; D.ver = W.n; D.charge = wound(); D.words = d ? d[0].toUpperCase() + d.slice(1) : D.ready ? 'Engine ' + (r + 1) + ' is ready' : ''; D.full = more && r < most && S.holds > 0 && r >= S.holds; if (D.full && performance.now() - G.fullAt < 4000) D.words = r + (r === 1 ? ' engine is' : ' engines are') + ' the most for this ' + F.device.kind(); // (build 319: full, this device carries no further engine at full speed (proc/device.js). A tap on the button says so)
    let n = 0, runs = 0; for (let e = 0; e < K.NE; e++) if ((G.K[K.EM] >> e) & 1) { if (flying() && G.K[29] !== 1 && G.K[K.EX + e] !== 1 && G.K[K.EF + e] > 1e-4) runs |= 1 << n; n++; } D.runs = runs; let used = 0; for (let e = 0; e < K.NE; e++) if ((G.K[K.EM] >> e) & 1) used += G.K[K.EB + e] - F.motor.BASE; const left = pk.blades - used; D.blades = left > 1 && n > 0 ? left : 0; // (blades, build 216: the prop blades that find no engine) the engines from left to right, as the props stand: a bit for each one that pulls
  }
  const NEWS = []; // build 262: the chests that the birds left since the last frame, each as a place on the page (px)
  function chestShow() { // build 262 (proc/loot.js, render/chest.js): the counter of the birds' chests, and where a new one comes from: its bird's place in the picture, or the nearest edge when that is out of sight
    NEWS.length = 0; const l = F.birds.S.chests; if (l.length) { const W = G.canvas.clientWidth, Hh = G.canvas.clientHeight, s = G.T.s; for (const q of l) { F.touch.screen(G.T, F.nav.vp, q.p[0], q.p[1], q.p[2], W, Hh); const back = s[2] <= 1e-6; NEWS.push([back ? 0.5 * W : Math.max(0, Math.min(W, s[0])), back ? Hh : Math.max(0, Math.min(Hh, s[1])), F.loot.golden(q.w)]); } l.length = 0; }
    F.chest.show(G.Wn ? G.Wn.pk : null, F.dials.P.on && G.I.live, NEWS, performance.now()); F.opts.count(); // (build 355: the Feathers tab's counts)
  }
  const ASK = { k: new Float64Array(10), go: false }; // build 224: the numbers that the last answer holds for, and the answer
  function rankMay() { // build 224: may the player's count go one higher (proc/spider.js's may)? Asked again when one of its numbers changed. What is missing stands in S.ask
    const S = G.Sp, pk = G.Wn.pk, r = G.rankWant || pk.rank, k = ASK.k; let same = true; const see = (i, v) => { if (k[i] !== v) { k[i] = v; same = false; } };
    see(0, r); see(1, S.ver); see(2, S.form); see(3, S.built); see(4, S.k < S.until ? pk.sticks : S.full[0]); see(5, S.k < S.until ? pk.paper : S.full[1]); see(6, pk.bands); see(7, (S.all ? 1 : 0) + (S.k < S.until ? 2 : 0)); see(8, S.took); see(9, S.holds); if (!same) ASK.go = F.spider.may(S, r + 1); return ASK.go;
  }
  function rankPush(d) { // build 219 (Tony, 2026-12-23, 21:30): a press of promote (1) or demote (-1): the player's rank, one engine more or less, into the log. It counts at home too, so a flight can go straight for 3 or 5 engines from its start
    const pk = G.Wn ? G.Wn.pk : null; if (!pk || !G.grow || G.testing || !G.I.live) return; const r = Math.max(1, Math.min(F.spider.ranks(G.St), (G.rankWant || pk.rank) + d)); if (d > 0 && F.dials.P.full) G.fullAt = performance.now(); if (d > 0 && !F.spider.may(G.Sp, r)) return; G.rankWant = r; ASK.k[0] = -1; // (build 224: not past what the bands and the parts on board make)
    F.inputs.push(G.I, 18, r, 0, 0, performance.now());
  }
  const BVW = [F.nav.vp, F.pip.vp]; // build 251: the frame's two views
  const BW = { dt: 0, k: 0, flying: false, rest: false, V: [0, 0, 0], M: 1, mid: [0, 0, 0], ahead: [0, 1, 0], right: [1, 0, 0], St: null, Sx: null, wood: null, seed: 0, o: -1, t: 0 }; // build 237: the flight as the birds see it (proc/birds.js's tick), as the newest frame shows the plane
  BW.at = function (out, x, y, z) { const T = G.T, f = G.ring.f, o = BW.o; F.touch.turn(T, f, o + 20, x, y, z); for (let c = 0; c < 3; c++) out[c] = f[o + 1 + c] + T.age * f[o + 4 + c] + T.w[c]; return out; };
  BW.ground = (x, y) => F.world.heightAt(G.Wn, x, y); BW.push = (kind, x, y, z) => F.inputs.push(G.I, kind, x, y, z, performance.now()); BW.put = (d, kind, x, y, z) => F.inputs.insert(G.I, G.C.k + 1 + d, kind, x, y, z); // put (build 248): d steps after the next one
  BW.loud = (e) => { const K = G.K, KP = F.keeper; return (K[KP.EM] >> e) & 1 && K[KP.EX + e] !== 1 ? K[KP.EP + e] : 0; }; // build 332: how loud the engine at the place e is, for an owl's ears: the power (W) that its prop puts into the air. A prop that is off makes no sound
  BW.bears = () => { const q = G.Tr.last && G.Tr.last.ok ? G.Tr.last : G.Gr ? G.Gr.fly.glideSky.trim : null; return (q && q.bears) || 0; }; // build 339: how far out on the wing a load as heavy as the plane could hang (proc/trim.js), for a goose's weight
  BW.engs = () => F.keeper.bits(G.K[F.keeper.EM]); BW.bands = () => (G.Wn.pk ? G.Wn.pk.bands : 0); // and how many engines work, and the plane's bands
  const BWS = { k: 0, p: [0, 0, 0], v: [0, 0, 0], hits: 0, lies: false }; BW.stone = function (i, k) { const s = G.ring.newest; if (s <= k || !F.ring.has(G.ring, s)) return null; const f = G.ring.f, o = F.ring.at(G.ring, s) + 36 + 8 * i, c = Math.round(f[o + 3]); if (c === 0) return null; BWS.k = s; for (let q = 0; q < 3; q++) { BWS.p[q] = f[o + q]; BWS.v[q] = f[o + 4 + q]; } BWS.hits = c >> 2; BWS.lies = (c & 3) === 2; return BWS; }; // build 243: the raven's stone i as the newest summary has it, once a step after k flew it (null: none)
  BW.path = function (d) { const V = G.Wn.Wd.valley, A = F.valley.axis(V, F.valley.station(V, BW.mid[0], BW.mid[1]) + d / V.S); return [A.x - A.cc * Math.cos(A.th), A.y + A.cc * Math.sin(A.th), A.z, A.th]; }; // the river's middle d m down the valley from the plane
  function birdsWatch() { // build 237 (spec 12): the birds of a flight in the valley, once a refresh, in the frame's game time. No bird comes in the accept test or in a replay
    const T = G.T, on = pickOn() && G.I.live && !G.testing && !!T; if (on) F.touch.seen(T, G.ring, G.fn); if (!on || T.o < 0) { if (BW.flying) { BW.flying = false; BW.dt = 1; F.birds.tick(BW); if (G.Sp) G.Sp.held = -1; } G.el.send.disabled = true; return; }
    G.el.send.disabled = G.C.paused;
    const f = G.ring.f, o = BW.o = T.o; if (f[o + 20] === 0 && f[o + 21] === 0 && f[o + 22] === 0 && f[o + 23] === 0) return; BW.flying = true; const s = G.fn[F.FN.seen], now = (s >= 0 && F.ring.has(G.ring, s) ? s : G.ring.newest) / F.TIME.rate + T.age; BW.dt = now < BW.t - 1 ? 0 : Math.max(0, Math.min(1, now - BW.t)); BW.t = now < BW.t - 1 ? now : Math.max(BW.t, now); // the clock of what the page shows: the plane's own steps, so a pause, the slow motion and a slow device hold the birds as they hold the plane
    BW.soap = soapOn; BW.slid = soapSlips; BW.owls = G.Owl.list; BW.hot = G.Spark.list; BW.shoos = shoos; BW.shooed = shooed; BW.tear = tears; BW.dazzle = dazzle; BW.bait = bait; BW.bites = bites; BW.frees = frees; BW.pricks = pricks; BW.kite = keeps; BW.kept = kept; BW.stung = stung; BW.glue = glued; BW.sticks = sticks; BW.cuts = cuts; BW.unsticks = unsticks; BW.k = G.C.k; BW.eye = F.nav.eye; BW.wood = G.Wn.wood || null; BW.rest = F.keeper.resting(G.K, G.Wn); BW.tied = !!G.Sg && F.snag.live(G.Sg); /* build 339: the crew frees it from a tree */ BW.M = f[o]; BW.St = G.St; BW.Sx = G.Sx; BW.seed = G.birdSeed; BW.mends = !!G.Sp && G.Sp.now !== 0; BW.night = F.render.nightOf(G.R); // mends (build 251): the spider works
    for (let c = 0; c < 3; c++) { BW.V[c] = f[o + 4 + c]; BW.mid[c] = f[o + 1 + c] + T.age * f[o + 4 + c]; } F.touch.turn(T, f, o + 20, 0, 1, 0); const l = Math.hypot(T.w[0], T.w[1]) || 1; BW.ahead[0] = T.w[0] / l; BW.ahead[1] = T.w[1] / l; BW.ahead[2] = 0; BW.right[0] = BW.ahead[1]; BW.right[1] = -BW.ahead[0];
    if (G.K[126] > 0 && F.birds.S.held < 0 && !(BW.free > G.C.k && BW.free <= G.C.k + 60)) { BW.free = G.C.k + 60; BW.push(20, 0, 0, 0); } if (G.K[134] > 0 && G.C.k > F.birds.S.free1 && !(BW.free1 > G.C.k && BW.free1 <= G.C.k + 60)) { BW.free1 = G.C.k + 60; BW.push(20, 4, 0, 0); } // a flight that came back from a snapshot while a beak held on (134: a starling's, build 248): that bird is gone
    F.tow.tick(G.Tow, BW, G.K, G.Gun.spots, TX); F.birds.tick(BW); if (G.Sp) G.Sp.held = F.birds.S.grip; }
  const soapOn = (a) => F.suds.covers(G.Suds, a), soapSlips = () => F.cardgame.tell('It slips off the bubbles.'); // a bird that goes for a part under the soap bubbles (proc/birds.js's slide)
  const shoos = (x, y, z) => F.owl.shoos(G.Owl.list, x, y, z), tears = (x, y, r) => F.owl.tear(G.Owl, x, y, r), shooed = () => F.cardgame.tell('The starlings see the owl and fly on.'); // the paper owl, for the birds
  const dazzle = (b, r) => { if (!F.tape.dazzles(G.Tape, r)) return false; F.cardgame.tell('The foil dazzles the ' + b.kind + '.'); return true; }; // the scare tape, for the birds
  const keeps = () => F.hawkkite.keeps(G.Kite), kept = () => F.cardgame.tell('Some of the starlings see your hawk and stay away.'); // the hawk kite, for the birds
  const pricks = (a) => F.pins.pricks(G.Pins, a), stung = (b) => F.cardgame.tell('The ' + b.kind + ' grips your pins and lets go.'); // the pin spikes
  const glued = (side) => F.glueboard.free(G.Glue, side), sticks = (q, b) => { q.b = b; F.cardgame.tell('A starling sticks to your glue board, and the others on that side flee.'); }, unsticks = (q, b, cut) => { q.b = null; if (cut) F.cardgame.tell('The spider cut the starling loose.'); }, cuts = (q) => F.spider.gunUp(G.Sp, G.C.k, q.p, q.g.cut, 'glue board', 'cuts the starling loose'); // the glue board, for the birds
  function tipsGo() { const S = G.Sp, Sx = G.Sx, fits = (k) => !S || F.spider.fits(S, k); for (const q of G.Gun.spots) if (q.tip) q.moves = q.k >= 0 && !fits(q.k); F.glueboard.follow(G.Glue, G.Gun.spots, (k) => fits(k) && !(Sx.mrk[k] & 100) && !!Sx.on[G.St.lnk[4 * k]] && !!Sx.on[G.St.lnk[4 * k + 1]]); F.tow.follow(G.Tow, G.Gun.spots, S ? S.form : 0, (k) => !(Sx.mrk[k] & 100) && !!Sx.on[G.St.lnk[4 * k]] && !!Sx.on[G.St.lnk[4 * k + 1]]); } // the places on the wing's tips go along as it grows
  const TX = { stands: (q) => F.gunner.whole(G.Gun, G.Sx, q), dice: Math.random, tell: (t) => F.cardgame.tell(t), used: () => F.cardgame.used(F.tow.ID), say: (act, p) => F.hear.gun(act === 'hit' ? 'cross' : 'sling', act, 63, p[0], p[1], p[2], act === 'hit' ? { on: 'bird' } : {}) }; // what the grapple asks of the page (proc/tow.js)
  const bait = () => F.gearhook.bait(G.Hook), bites = (q, b) => { F.gearhook.bites(G.Hook, q, b); F.cardgame.tell('The ' + b.kind + ' bites the fish and hangs on your hook.'); }, frees = (q, b) => { F.gearhook.frees(G.Hook, q); F.cardgame.tell('The ' + b.kind + ' tears free and flees. The thread winds back.'); }; // the gear hook, for the birds
  const engineUp = (q) => G.St.props.some((fr, t) => Math.abs(G.St.propX[t] - G.St.pos[q.a * 4]) < 0.01 && fr.some((j) => G.Sx.on[j])); // does the engine under mount q stand
  function planeSees(x, y, z) { // a place of the plane's design (m) on the screen as this frame shows the plane (CSS px), or null: it is behind the eye (the page's hand of cards asks, proc/cardhand.js)
    const T = G.T, f = G.ring.f, o = T.o, c = G.Sx.c; if (o < 0) return null; F.touch.turn(T, f, o + 20, x - c[0], y - c[1], z - c[2]); F.touch.screen(T, F.nav.vp, f[o + 1] + T.age * f[o + 4] + T.w[0], f[o + 2] + T.age * f[o + 5] + T.w[1], f[o + 3] + T.age * f[o + 6] + T.w[2], G.canvas.clientWidth, G.canvas.clientHeight); return T.s[2] > 0.02 ? T.s : null; }
  const POP = { swarm: (p) => { const b = F.birds.flockAt(p); return b && b.p; }, bang: (p) => { F.hear.gun('rocket', 'hit', 62, p[0], p[1], p[2], { on: 'wood', loud: 0.6 }); if (F.birds.startle(p)) F.cardgame.tell('Bang! The swarm flees and leaves a chest.'); } }, popOf = (who) => G.Gun.list[F.cards.FIGHTERS.findIndex((q) => q.id === who)]; // the party popper (proc/popper.js)
  const SPARK = { stands: (q) => gunWhole(q), spill: (p) => { if (G.I.live && G.Fire) F.fire.spill(G.Fire, p.slice(), G.Spark.V.slice(), G.C.target, F.TIME.rate); F.cardgame.tell('The sparkler fell on the plane and set it on fire!', 6); } }, MAY = { popper: () => !!F.birds.flockAt(), sparkler: () => !CX.rest, cap: () => !CX.rest && !!F.birds.threat(), soap: () => !CX.rest && !!F.birds.dry() }, DOES = { popper: F.popper.pull, sparkler: F.sparkler.light, cap: F.bottlecap.fling, soap: F.soap.squeeze }; // the sparkler (proc/sparkler.js), when each trick can be played, and how a fighter begins it
  const HITS = { off: (n) => 'Bonk! ' + n + ' breaks off its attack.', helmet: () => 'Clang! The samurai eagle wears a helmet.', one: () => 'Bonk! One starling falls out of the swarm.', soapy: (n) => 'Splash! ' + n + ' has soap in its wings.', weak: (n) => n + ' cannot fly on with soapy wings. It leaves.', few: () => 'Splash! Soapy starlings fall out of the swarm.' }, CAPS = { mark: (p, by) => (by === 'soap' ? F.birds.dry(p) : F.birds.threat(p)), meets: (id, at, J, by) => { const q = by === 'soap' ? F.birds.lather(BW, id, at) : F.birds.knock(BW, id, at, J); if (q && q.did) F.cardgame.tell(HITS[q.did]('The ' + F.tow.the(q.b))); return q && q.b.v; } }; // the bottle cap (proc/bottlecap.js): which bird, and what the hit does
  const CW = { St: null, N: null, S: null, dt: 0, free: false, may: (k) => MAY[k](), busy: (who) => F.popper.busy(popOf(who)), does: (k, who) => DOES[k](popOf(who)), kept: (who) => F.bottlecap.kept(popOf(who)), crew: () => F.board.there(G.Crew.board), // the flight as the cards see it (proc/cardgame.js)
    k: () => G.C.k, have: () => { const pk = G.Wn.pk; return [pk.sticks, pk.paper, pk.bands]; }, stand: (k) => !(G.Sx.mrk[k] & 100), pay: (s, p, b) => F.inputs.push(G.I, 21, s, p, b, performance.now()), see: planeSees,
    hangs: (at) => F.lamp.whole(G.Lamp, at, G.Sx.on) && F.owl.whole(G.Owl, at), spill: (at) => [[F.lamp, G.Lamp], [F.stirling, G.Stir]].some(([M, U]) => M.spill(U, at, G.I.live ? G.Fire : null, G.C.target, F.TIME.rate)), // the lantern under the wing (proc/lamp.js) and an owl that a stone tore (proc/owl.js), and the fire of what breaks off
    place: (at) => { const q = F.gunner.placeOf(G.Gun, at), Sx = G.Sx; if (!q) return { q: null, open: false }; const tip = at[0] === 't' || at[0] === 'g', spot = at[0] === 's' || tip, has = tip ? q.k >= 0 : spot || Number(at.slice(1)) < F.spider.engines(G.Sp.form); return { q: q, down: !has || (!tip && !F.spider.fits(G.Sp, q.k)), gone: !Sx.on[q.a] || !Sx.on[q.b] || (Sx.mrk[q.k] & 64) !== 0, open: has && !!F.gunner.whole(G.Gun, Sx, q) && (spot || engineUp(q)) }; } }; // a mount: down: the plane that the player wants has none there. gone: it broke away. open: it stands whole, and so does its engine
  const gunWhole = (q) => F.gunner.whole(G.Gun, G.Sx, q), gunHangs = (p, g) => F.inputs.push(G.I, F.weigh.KIND, p, g, 0, performance.now()); // the guns' weight goes to the steps
  const FX = { valley: () => (G.Wn.Wd ? F.world.valleyOf(G.Wn.Wd) : null), ground: (x, y) => BW.ground(x, y), pay: (s, p, b) => CW.pay(s, p, b), camp: () => G.Camp, /* for a story scene (proc/story.js) */ dt: 0, home: true, rest: false, mid: BW.mid, V: BW.V, high: 0, lever: 0, wing: false, aboard: () => F.board.aboard(G.Crew.board), hops: () => G.Crew.board.list.some((M) => M.hop), board: (n) => F.board.come(G.Crew, G.Crew.board, G.Sx, n), birds: () => F.birds.S.list.filter((b) => b.kind !== 'crow' && !b.gone && !b.limp && b.st !== 'leave' && b.st !== 'fall').length, send: (k, l) => F.birds.send(BW, k, l), hold: () => { F.birds.S.wait = Math.max(F.birds.S.wait, 20); }, gives: (id) => F.cardgame.gives(id), armed: () => F.cardgame.armed(), next: () => F.cardgame.next(), noise: (what, p) => { if (what === 'tick' || what === 'leaf') F.hear.gun(what === 'tick' ? 'cross' : 'blow', 'hit', 64, p[0], p[1], p[2], { on: what === 'tick' ? 'wood' : 'ground', loud: what === 'tick' ? 0.3 : 0.2 }); else if (what === 'stop') F.hear.gun('rocket', 'hit', 64, p[0], p[1], p[2], { on: 'wood', loud: 0.35 }); else F.hear.gun('sling', 'shot', 64, p[0], p[1], p[2]); }, // the first flight (proc/first.js) as this page has it
    stop: () => FG.on, road: () => FR.on, place: { mid: BW.mid, ahead: BW.ahead, R: 0, from: null, via: null, yaw: 0, ground: (x, y) => BW.ground(x, y), blocks: (x, y, r) => { const V = G.Wn.Wd ? F.world.valleyOf(G.Wn.Wd) : null; if (V && F.stops.blocks(V, x, y, r)) return true; if (V) { const k = F.valley.height(V, x, y, FV).kind, K = F.valley.KIND; if (k === K.water || k === K.house || k === K.cliff || k === K.wall) return true; } if (!G.Wn.wood) return false; const n = G.Wn.wood.trunks(x, y, BW.ground(x, y) + 0.1, 0, r + 0.6, FT9); for (let i = 0; i < n; i++) if (Math.hypot(FT9[3 * i] - x, FT9[3 * i + 1] - y) < r + FT9[3 * i + 2]) return true; return false; },
      get arms() { return F.cardgame.owed().map((id) => ({ id: id, at: () => { if (id !== 'box') { if (id === 'pip') return gunnerAt(FA) ? FA.slice() : null; const M = G.Crew.board.list.find((q) => q.id === id || (id === 'gerald' && q.id === 'lenny' && q.on)); if (M && M.on && M.j >= 0) return F.crew.world(G.Crew, M.p, 0.02, [0, 0, 1], [0, 0, 0]); } return BW.mid; } })); } } }, FV = { z: 0, kind: 0, slope: 0 }, FT9 = new Float64Array(96), FA = [0, 0, 0];
  const FG = { on: null, k: 0, t: -1, d: 0, p: [0, 0, 0] }, FR = { on: null, s: 0, d: 0, p: [0, 0, 0] }; // the gas station that the first flight leads to (proc/stops.js), and its first pip on the road (proc/quests.js)
  function stopWatch() { // four times a second: the station near the plane, whose dumpster stands there, and the one that he is sent to. It stays that one until he is well past it
    if (Math.abs(BW.t - FG.t) < 0.25) return; FG.t = BW.t; const V = G.Wn.Wd ? F.world.valleyOf(G.Wn.Wd) : null, P = FX.place; if (!V) { P.from = null; FG.on = FR.on = null; return; } const s = F.valley.station(V, BW.mid[0], BW.mid[1]), S = V.S, B = F.stops.BIN, near = F.stops.near(V, s, 100 / S)[0]; if (near) { const a = F.stops.place(V, near, B.x, B.y), b = F.stops.place(V, near, B.x + 4 * B.to[0], B.y + 4 * B.to[1]); P.from = a; P.via = F.stops.place(V, near, B.x, 0.8); P.yaw = Math.atan2(b[1] - a[1], b[0] - a[0]); } else P.from = null;
    let T = FG.k ? F.stops.of(V, FG.k) : null; if (!T || F.first.S.step !== 'calm' && F.first.S.step !== 'dump' || s - T.s > 75 / S) T = F.stops.next(V, s, F.first.FT.long / S); FG.k = T ? T.k : 0; if (T) { FG.p = F.stops.place(V, T, B.x, B.y, 2.2); FG.on = FG; } else FG.on = null;
    if (!F.first.on()) { FR.on = null; return; } if (!FR.s || s - FR.s > 75 / S || FR.s - s > 4000) { FR.s = F.quests.open(V, s + (FR.s && s > FR.s ? 0.5 : 1) * F.first.FT.far / S); F.road.spot(V, FR.s, 0, 1.6, F.road.at(V, FR.s, {}), FR.p); } FR.on = FR; }
  function firstWatch() { // the first flight's guidance, once a refresh, in the birds' game time
    if (G.testing || G.arena || !G.Crew || !G.Gun || !G.run) { questShow(null); return; } FX.home = !BW.flying || G.K[0] === 0; FX.dt = BW.dt < 1 ? BW.dt : 0; FX.high = BW.mid[2] - BW.ground(BW.mid[0], BW.mid[1]); FX.rest = BW.rest && !BW.tied && FX.high < 1.2; /* a plane that hangs in a tree has not landed */ FX.lever = F.keeper.top(G.K); FX.wing = !!(G.I.c[4] || G.I.c[5]); const P = G.St.pos, c = G.Sx.c; if (!FX.home) { let R = 0; for (let i = 0; i < G.St.n; i++) if (G.Sx.on[i]) R = Math.max(R, Math.hypot(P[4 * i] - c[0], P[4 * i + 1] - c[1])); FX.place.R = R; } if (!FX.home) stopWatch(); else FR.s = 0; for (const q of [FG, FR]) q.d = Math.hypot(q.p[0] - BW.mid[0], q.p[1] - BW.mid[1]); FX.place.rest = FX.rest; FX.place.half = F.nav.half(); F.first.tick(FX); if (F.story) F.story.tick(FX); F.nav.visit(F.first.S.D && F.first.S.D.view.s > 0 ? F.first.S.D.view : F.story && F.story.S.view.s > 0 ? F.story.S.view : G.Camp.view); questShow(FX.home ? null : F.quests.next(FX)); }
  const questShow = (q) => { if (!G.waypoint) return; F.waypoint.show(G.waypoint, F.nav.vp, q, G.canvas.clientWidth, G.canvas.clientHeight); }; // the way to the next quest (render/waypoint.js)
  function cardWatch() { // the player's cards and the waves' chests, once a refresh, in the birds' game time
    firstWatch(); const on = BW.flying && !G.testing && !!G.Gun && !!G.Sp; if (!on) { F.cardgame.rest(); F.towhand.frame(); F.fishview.tick(null); return; } CW.St = G.St; CW.N = G.Gun; CW.S = G.Sp; CW.dt = BW.dt; CW.free = !F.opts.O.limits;
    F.cardgame.tick(CW, BW); F.weigh.tick(G.St, G.Gun, gunWhole, G.Wn.pk, G.C.k, gunHangs, G.Suds); const w = G.canvas.clientWidth, h = G.canvas.clientHeight; F.cardgame.marks((p) => { F.touch.screen(G.T, F.nav.vp, p[0], p[1], p[2], w, h); return G.T.s; }, w, h); F.towhand.frame(); fishWatch(w, h); }
  const FH = { seats: [], fire: false, go: false, now: 0, w: 0, h: 0, far: 1, at: (id) => { const p = seen9(id); return p && [p[0], p[1], Math.max(0.75, Math.min(1.25, FH.far / p[2]))]; } }, SAT = [0, 0, 0], seen9 = (id) => { if (!F.camp.where(G.Camp, id, SAT)) return null; F.touch.screen(G.T, F.nav.vp, SAT[0], SAT[1], SAT[2], FH.w, FH.h); return G.T.s[2] > 0.02 ? G.T.s : null; };
  function fishWatch(w, h) { // go fish round the campfire (proc/fish.js, render/fishview.js): who sits there, and is a throttle open
    const K = G.Camp; FH.now = performance.now(); FH.w = w; FH.h = h; FH.go = F.keeper.top(G.K) > 0.01; FH.deck = F.cardgame.S.D; FH.fire = K.on && K.lit > 0.6 && K.view.u > 0.98; FH.seats.length = 0; for (const [id, M] of K.who) if (M.st === 'sit') FH.seats.push([id, M.ang]); FH.fire = FH.fire && FH.seats.length > 0;
    if (FH.fire) { F.touch.screen(G.T, F.nav.vp, K.at[0], K.at[1], K.at[2] + 0.025, w, h); FH.far = G.T.s[2]; } F.fishview.tick(FH); }
  function crowTap(x, y) { return !G.testing && BW.flying && !G.C.paused && F.birdview.tap(x, y) && F.shopview.open(BW); } // a tap on the crow, or on the goods over it, opens its shop (render/shop.js), and the flight waits
  const SHOP = { pause: (on) => { G.C.paused = on; }, place: () => pipPlace(), have: () => { const pk = G.Wn.pk; return { feathers: F.loot.KINDS.reduce((a, _, k) => a + (k ? pk.fe[k] : 0), 0), paper: pk.paper, sticks: pk.sticks, bands: Math.max(0, pk.bands - 1), keep: Math.max(0, F.loot.KINDS.indexOf(F.opts.O.plume)) }; } }; // what the shop needs of the game. One band stays on the plane, and the feathers of the player's own color go last
  function pickTap(x, y) { let best = -1, bd = PKR.tap * PKR.tap; for (let i = 0; i < PKR.n; i++) { const dx = PKR.x[i] - x, dy = PKR.y[i] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = PKR.c[i]; } } return best; } // build 203: the marker nearest a tap, within 44 px (its cell, or -1)

  const grams = (N) => { const g = 1000 * N / F.PHYS.g; return (Math.abs(g) < 9.95 ? g.toFixed(1) : Math.round(g)) + ' g'; }, lasts = (t) => (!(t < 600) ? '10+ min' : t < 99.5 ? Math.round(t) + ' s' : (t / 60).toFixed(1) + ' min');
  function throttle(el, num, e) { // build 215: a throttle on the page. e: the engine's place, or -1 for the big one. id, y, t, t0, moved: the finger on it; val, sent: its place under the finger, and the one that it sent last; shown, name: what it shows
    const M = F.match.dress(el, e < 0), line = (tag) => { const q = document.createElement(tag); num.appendChild(q); return q; };
    const Q = { el: el, M: M, T: line('span'), u: line('small'), v: line('small'), has: null, e: e, id: -1, y: 0, t: 0, t0: 0, moved: 0, val: 0, sent: 0, shown: NaN, name: '' }; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => el.addEventListener(n, (ev) => leverTouch(Q, ev, i))); return Q; }
  function minis() { // build 215: the engines' own throttles, one for each place, in the order of the props along the span
    const box = G.el.minis; if (!box) return; for (let e = 0; e < F.keeper.NE; e++) { const b = document.createElement('div'), num = document.createElement('span'); num.className = 'num'; b.className = 'mini'; b.hidden = true; b.setAttribute('role', 'slider'); b.appendChild(num); box.appendChild(b); G.minis.push(throttle(b, num, e)); }
  }
  const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function leverDraw(Q, off, set, charge, hand, name) { // build 164: a throttle, a matchstick poked into the paper and seen from above (render/match.js draws it). Its base is the origin. Its head stands down the screen
    // at none, over the base at half, and up the screen at all. A prop that is off shows a hollow head at the bottom. The wrinkles round the hole are the band's charge: all the way round at 100%, a quarter of it when it is empty. Made again only when a number changes
    const v = Q.id >= 0 ? Q.sent : set, t = Math.round((off ? -1 : 2 * v - 1) * Q.M.m.L), pc = Math.round(100 * charge), key = t * 4000 + pc * 8 + (off ? 1 : 0) + (hand ? 4 : 0); if (key === Q.shown && name === Q.name) return; Q.shown = key; Q.name = name;
    F.match.lean(Q.M, t / Q.M.m.L); F.match.charge(Q.M, charge); Q.el.classList.toggle('off', off); Q.M.head.classList.toggle('hand', hand);
    Q.el.title = name + ': ' + (off ? 'the prop is off' : Math.round(100 * v) + '%') + ', the band at ' + pc + '%'; Q.el.setAttribute('aria-label', Q.el.title);
  }
  function leverShow() { // build 164: the throttle. Build 215 (Tony, 2026-12-23, 22:38: "Expose all engine props individually to the user as build 94."): from two engines on each has a small one of its own. A pill in the bottom row hides and shows those
    // Build 216 (Tony, 2026-12-24, 00:37: "Add thrust values so I can understand the throttling and rubber runout. The big throttle is meant to hit a target."): the big one shows the thrust of all engines over its target, and a tick on its way where that thrust stands; each engine its thrust (red when its band gives less than its throttle asks for), how long its band lasts at it, and its blades
    const el = G.el, K = G.K, KP = F.keeper, MO = F.motor, mo = G.Wn && G.Wn.grow ? G.Wn.grow.motor : null, on = !!mo && flying() && K[35] === 1 && !G.testing; if (!el.levs) return;
    if (el.levs.hidden === on) el.levs.hidden = !on; const m = on ? K[KP.EM] : 0, n = KP.bits(m), many = n > 1, open = many && G.engsOpen, now = performance.now(), tell = on && now - G.levTold > 200; if (tell) G.levTold = now;
    if (el.engs) { if (el.engs.hidden === many) el.engs.hidden = !many; const p = G.engsOpen ? 'true' : 'false'; if (el.engs.getAttribute('aria-pressed') !== p) el.engs.setAttribute('aria-pressed', p); }
    if (el.minis && el.minis.hidden === open) el.minis.hidden = !open; let k = 0, E = 0, P = 0, few = 99, much = 0; for (const Q of G.minis) { const e = Q.e, has = ((m >> e) & 1) !== 0, is = open && has; if (Q.el.hidden === is) Q.el.hidden = !is; if (has) { E += MO.energy(mo, K[KP.ET + e]); P += K[KP.EP + e]; few = Math.min(few, K[KP.EB + e]); much = Math.max(much, K[KP.EB + e]); } if (!is) { Q.id = -1; continue; } k++;
      const off = K[KP.EX + e] === 1, c = MO.charge(mo, K[KP.ET + e]), T = K[KP.EF + e]; leverDraw(Q, off, K[KP.EL + e], c, !off && ((K[KP.MA] >> e) & 1) !== 0, 'Engine ' + k + ' of ' + n + ' from the left');
      if (tell) { put(Q.T, Q.id >= 0 && !off ? Math.round(100 * Q.sent) + '%' : off ? 'off' : grams(T)); Q.T.className = !off && K[KP.EA + e] > 0.03 && KP.weak(K, e) ? 'weak' : ''; put(Q.u, KP.winds(K, e) ? '\u21bb ' + Math.round(100 * c) + '%' : K[KP.EP + e] > 1e-4 && T > 0.025 * K[KP.TL] ? lasts(MO.energy(mo, K[KP.ET + e]) / K[KP.EP + e]) : c < F.PHYS.hamster.windAt ? 'waits' : '\u2013'); put(Q.v, K[KP.EB + e] + ' blades'); } }
    if (!on) { G.lev.id = -1; return; } const lv = K[KP.TL], T = K[KP.TH], x = T - K[KP.TD], at = lv > 0 ? (x <= lv ? 0.5 * Math.max(0, x) / lv : 0.5 + 0.5 * Math.min(1, (x - lv) / Math.max(1e-6, K[KP.FU] - lv))) : 0; leverDraw(G.lev, K[29] === 1, K[28], MO.charge(mo, K[30]), false, 'Throttle');
    if (el.levHas) { const y = Math.round(-(2 * at - 1) * F.match.SIZE.big.L); if (y !== G.levHad) { G.levHad = y; el.levHas.style.transform = 'translateY(' + y + 'px)'; } }
    if (tell) { put(G.lev.T, K[29] === 1 ? 'off' : grams(Math.max(0, T))); G.lev.T.className = T < 0.97 * K[KP.TT] && T > 0 && K[31] > 0.98 ? 'weak' : ''; put(G.lev.u, 'of ' + grams(K[KP.TT])); put(G.lev.v, (P > 1e-3 && T > 0.05 * lv ? lasts(E / P) : '\u2013') + (many ? '' : ' \u00b7 ' + few + ' bl')); }
  }
  function leverTouch(Q, e, what) { // a finger on a throttle. A drag moves it between none and all, faster for a faster finger. The big one has a stop at its center (level flight: Tony, 2026-12-22, 21:04), and a tap at its bottom turns every prop off, and on again. An engine's own one goes by its thrust: a tap turns
    // its prop off, and on again (Tony, 2026-12-24, 00:37: "explicit 100-0% thrust, tap off"), and near the others it falls in line and follows the big one again
    const K = G.K, KP = F.keeper, one = Q.e >= 0, live = G.I.live && !G.testing && !G.C.paused && flying() && K[35] === 1, set = one ? K[KP.EL + Q.e] : K[28], off = (one ? K[KP.EX + Q.e] : K[29]) === 1; e.preventDefault(); e.stopPropagation();
    if (what === 0) { if (!live || Q.id >= 0) return; Q.id = e.pointerId; Q.y = e.clientY; Q.t = e.timeStamp; Q.t0 = e.timeStamp; Q.moved = 0; Q.val = set; Q.sent = set; try { Q.el.setPointerCapture(e.pointerId); } catch (x) { /* an old pointer */ } return; }
    if (e.pointerId !== Q.id) return;
    if (what === 1) { const dy = Q.y - e.clientY, dt = Math.max(1, e.timeStamp - Q.t) / 1000, sp = Math.abs(dy) / dt, k = Math.min(LEVER.most, 1 + (sp / LEVER.slow) * (sp / LEVER.slow)); Q.y = e.clientY; Q.t = e.timeStamp; Q.moved += Math.abs(dy);
      if (live && !off && Q.moved >= LEVER.tap) { Q.val = Math.max(0, Math.min(1, Q.val + k * dy / Math.max(1, window.innerHeight))); let v = Q.val; const b = one ? KP.others(K, Q.e) : 0.5, near = Math.abs(v - b) < LEVER.snap; if (near) v = b; if (Math.abs(v - Q.sent) > 0.002 || ((v === 0 || v === 1 || near) && v !== Q.sent)) { Q.sent = v; F.inputs.push(G.I, 10, 0, one && near ? -1 : v, Q.e + 1, performance.now()); } }
      return; }
    if (what === 2 && live && Q.moved < LEVER.tap && e.timeStamp - Q.t0 < LEVER.tapMs) { if (off) F.inputs.push(G.I, 10, 1, 0, Q.e + 1, performance.now()); else if (one || set <= LEVER.idle) F.inputs.push(G.I, 10, 1, 1, Q.e + 1, performance.now()); }
    Q.id = -1;
  }
  function windShow() { // build 200 (Tony, 2026-12-18, 15:17: "A super wind button that gives 20% charge a second every 60 seconds"): the button beside the speed build's gear, in a cruise with an
    // engine. It reads the logic's newest step (G.K): it stands with its wait's share done beside it, spins when it is ready, and spins fast while it winds. A band at its top (200%) holds it back (a press then does nothing)
    const el = G.el, mo = G.Wn && G.Wn.grow ? G.Wn.grow.motor : null, on = !!el.wind && !!mo && flying() && !G.testing;
    if (!el.wind) return; if (el.wind.hidden === on) el.wind.hidden = !on; if (!on) return;
    const SW = F.PHYS.motor.superWind, run = G.K[39] === 1, full = G.K[30] >= mo.over, pc = run ? -1 : Math.floor(100 * (1 - G.K[38] / SW.every)), key = pc * 2 + (full ? 1 : 0);
    if (key === G.windShown) return; G.windShown = key;
    const ready = !run && pc >= 100; el.windPc.textContent = run || ready ? '' : pc + '%'; el.wind.classList.toggle('ready', ready && !full); el.wind.classList.toggle('runs', run);
    el.wind.title = run ? 'The super wind winds the band' : ready ? (full ? 'Super wind: ready (the band stands at 200%)' : 'Super wind: ready') : 'Super wind: ' + pc + '%'; el.wind.setAttribute('aria-label', el.wind.title); el.wind.disabled = !ready || full;
  }
  const SA = new Float64Array(3);
  function spiderAt(out) { // build 215: her place in the world (m) as the newest frame shows the plane, into out: at her crane while she builds it, works it or packs it (build 214), else on the frame. False with no flight
    const S = G.Sp, Tt = G.T; if (!S || !Tt || !flying() || !G.grow || G.testing) return false; F.touch.seen(Tt, G.ring, G.fn); if (Tt.o < 0) return false; if (F.crew.at(G.Crew, 'charlotte', out)) return true; // where her body is drawn (proc/crew.js)
    if (G.Cr && F.crane.busy(G.Cr) && G.Cr.grown > 0) { for (let i = 0; i < 3; i++) out[i] = G.Cr.at[i]; return true; }
    if (G.Sg && F.snag.live(G.Sg) && !G.Sp.quick) { for (let i = 0; i < 3; i++) out[i] = G.Sg.at[i]; return true; }
    const o = Tt.o, f = G.ring.f; F.touch.turn(Tt, f, o + 20, S.at[0] - G.Sx.c[0], S.at[1] - G.Sx.c[1], S.at[2] - G.Sx.c[2]); for (let i = 0; i < 3; i++) out[i] = f[o + 1 + i] + Tt.age * f[o + 4 + i] + Tt.w[i]; return true;
  }
  const PT = { id: -1, x: 0, y: 0, timer: 0, last: -1e9, say: 0, hold: 450, twice: 350, travel: 12 }; // build 215: a finger on the small viewport: its place, the long press's timer, the last tap that took nothing; ms of a long press, ms between a double tap's taps, px that a tap may move.
  function pipTouch(e, what) { // build 215 (Tony, 2026-12-23, 22:49: "Also the pickups floating on the little viewport should be clickable. Long press on it to change zoom. Double tap to focus characters.")
    e.preventDefault(); e.stopPropagation(); const stop = () => { if (PT.timer) clearTimeout(PT.timer); PT.timer = 0; PT.id = -1; };
    if (what === 0) { if (PT.id >= 0) return; PT.id = e.pointerId; PT.x = e.clientX; PT.y = e.clientY; try { G.el.pip.setPointerCapture(e.pointerId); } catch (x) { /* an old pointer */ } PT.timer = setTimeout(function () { PT.timer = 0; PT.id = -1; PT.last = -1e9; F.pip.zoom(); }, PT.hold); return; }
    if (e.pointerId !== PT.id) return;
    if (what === 1) { if (Math.hypot(e.clientX - PT.x, e.clientY - PT.y) > PT.travel) { stop(); PT.last = -1e9; } return; }
    stop(); if (what !== 2) return; const b = G.canvas.getBoundingClientRect(), c = G.I.live && !G.testing && flying() ? pickTap(e.clientX - b.left, e.clientY - b.top) : -1; if (c >= 0) { PT.last = -1e9; pickSend(c); return; }
    if (e.timeStamp - PT.last > PT.twice) { PT.last = e.timeStamp; return; }
    PT.last = -1e9; const el = G.el.pipSay, t = F.pip.focus(!!G.Crew && G.Crew.on && !!F.kitchen.cook(G.Crew.board)); if (el) { el.textContent = t; el.classList.add('on'); clearTimeout(PT.say); PT.say = setTimeout(function () { el.classList.remove('on'); }, 1200); }
  }
  function superShow() { // build 156: the Super build button with its charge (build 320: no marker stands for the spider any more. Tony, 2026-12-29: "I've just seen the spider is an icon now... not desirable." She is her own drawn body at every size)
    const S = G.Sp, el = G.el, on = !!S && flying() && G.grow && !G.testing;
    if (el.sup) { if (el.sup.hidden === on) el.sup.hidden = !on; if (on) { const run = G.C.k < S.until, pc = Math.floor(S.charge * 100), now = run ? -1 - pc : pc; if (now !== G.supShown) { G.supShown = now; const ready = !run && pc >= 100; el.supPc.textContent = ready ? '' : pc + '%'; el.sup.classList.toggle('ready', ready); el.sup.classList.toggle('runs', run); el.sup.title = run ? 'The super build runs' : ready ? 'Super build: ready' : 'Super build: ' + pc + '%'; el.sup.setAttribute('aria-label', el.sup.title); el.sup.disabled = !ready; } } } // build 163 (Tony, 2026-12-15: "Make speed build a gear that spins when it's ready"): the button is a gear (shell.html). It stands with the charge's percent beside it, spins when the charge is full, and spins fast while the run lasts
  }
  function idle() { return new Promise(function (res) { (function wait() { if (G.inFlight === 0 && !G.snapBusy && !G.reads.some((r) => r.busy)) res(); else setTimeout(wait, 2); })(); }); } // every answer in, and every read (not used in a frame)
  function fresh() { // the flight's first state, on the CPU and the GPU
    patchApply(-2, -2, 0); G.patchSent = null; // build 199: home's flat ground mesh
    HL.set = -1e9; // build 346: no start is under way. Up to build 344 the place of the last flight's start stayed, so the first steps of a plane that was just made again stood "60 m from its start", and the line said that the GPU gives wrong numbers (Tony's phone, 2026-12-30, 04:16Z: "a gpu problem between the tests 13, 15, 25, 27": there the combat test makes its plane anew)
    G.St.hung.fill(0); F.engine.load(G.E, G.St); F.clock.reset(G.C, 0); F.hear.reset(0); if (G.Sm) F.slowmo.reset(G.Sm); G.K.fill(0); G.rng[0] = KP.seed; F.ring.clear(G.ring); F.inputs.seek(G.I, 1); F.nav.reset();
    G.Sx.vane.fill(0); if (G.E.home && G.E.home.dress) G.Sx.vane.set(G.E.home.dress); F.stands.design(G.Sx); G.Sx.want = 0; G.Sx.pwant = 0; G.Sx.step = -1; G.Sx.last = -Infinity; G.readAt = -1; G.readOut = -1; G.readLook = false; G.lookAt = -Infinity; // the plane whole
    if (G.Wn.pk) { F.pickups.reset(G.Wn.pk); if (G.dress && G.grow) G.Wn.pk.fe.fill(99 * F.loot.SQUARE * G.St.nQ, 1); /* build 343: with ?feathers she has feathers on board for each square to come, and for 98 crashes (build 355: of every bird, so each color can be picked there). A new body rolls out in paper there too (build 352), and she dresses it */ if (!G.grow) { G.Wn.pk.form = G.St.forms - 1; G.Wn.pk.rank = (G.St.forms + 1) >> 1; } else if (G.Gr && G.Gr.form) { G.Wn.pk.form = G.Gr.form; G.Wn.pk.rank = F.grow.engines(G.Gr.form); } /* build 357: a plane that starts grown: the spider keeps it so */ } pickForget(); G.rankWant = 0; // build 288: a whole plane at home is of the largest form and rank. Before, the spider took it for a start plane, and in the accept test she took it apart as it flew. build 203: and no pickup taken, and no pool yet. Build 219: and the first rank
    F.birds.reset(); F.leave.reset(G.V); F.render.forget(G.R); // and no leave sent (build 150), and the view's history starts again (build 153)
    if (G.Sp) { F.spider.reset(G.Sp, 0); F.float.reset(G.Fl); F.crane.reset(G.Cr); F.snag.reset(G.Sg, G.Sp); } if (G.grow) G.K[1] = 3; // build 156: the spider at her seat; and the start plane's first flight is the cruise (the three throws at the tree stay the accept test's)
    F.trim.reset(G.Tr, null); // build 161: no trim's solve runs, and the strips' trim is flat until a cruise starts
  }
  function setGrow(on) { // build 156: home makes the growth's start plane from now on (proc/grown.js's image), or the whole plane (the accept test's flights). The next fresh, home, throw or set makes it
    const Gr = G.Gr, St = G.St; G.grow = !!on; if (!on && !Gr.big && St.forms > 1) { Gr.big = F.grown.image(St, F.grown.whole(St)); Gr.big.La = F.air.solved(G.Air, St, Gr.big); } // big (build 294): the whole plane is the one of the largest form, five engines with their cabin. Up to build 293 it held each part of the frame, so it flew with raised wing ends at each place that any size has them (Tony, 2026-12-28, 15:40Z: "the diahedral wings are showing at all segments during some of the accept tests")
    F.engine.setHome(G.E, on ? Gr.img : Gr.big || null); F.stands.setHome(G.Sx, on ? Gr.img : Gr.big || null);
    G.Wn.grow = on ? Gr.fly : null; G.Sp = F.spider.make(G.St, on ? Gr.rk : Gr.rkWhole, on ? Gr.built : null); G.Fl = F.float.make(G.St); G.Cr = F.crane.make(G.St); G.Sg = F.snag.make(G.St); G.Sh = F.shove.make(G.St); G.Sp.pk = G.Wn.pk; F.slide.on(G); G.Sp.carry = on ? Gr.fly.endless : null; // build 204: she takes her parts from the player's inventory. carry: the bands of endless flight at each count of engines, which the counter names (build 219: no engine waits for them any more)
  }
  async function summary0() { // the summary of state 0, which the first steps' logic reads
    const dev = G.gpu.dev, U = G.E.slotU[0];
    U[12] = G.E.n; U[13] = G.E.m; U[14] = 0; U[15] = 0;
    F.engine.writeInputs(G.E, 0, 1);
    const enc = dev.createCommandEncoder();
    F.engine.recordSummary(G.E, enc, 0);
    const st = G.stages[0];
    F.engine.copySummaries(G.E, enc, 0, 1, st.sum, 0); enc.copyBufferToBuffer(G.E.buf.sum, 0, st.buf, 0, 16);
    dev.queue.submit([enc.finish()]);
    st.busy = true; st.frame = ++G.frameNo; st.at = G.Q.refreshes; st.first = 0; st.k = 1; st.pairs = 0; st.t = performance.now(); st.ts = false; st.shows = false; st.win = false; G.inFlight++; st.est = 0; // build 181: step 0's summary, no work that the pacer counts
    st.wait = 1; st.sum.mapAsync(GPUMapMode.READ).then(st.told, st.fail); st.buf.mapAsync(GPUMapMode.READ).then(st.done, st.fail);
    await idle();
  }
  const HL = { k: -1, s: -1, t: 0, ts: 0, bad: '', seen: 0, set: -1e9, at: new Float64Array(3), lost: 0, w0: 0, often: 0, part: '', out: -1e9, hid: false }; // part and out (build 337): which part of the picture an error of the page stopped, and when (stops). lost, w0 and often (build 255): the steps of the window from step w0 on that threw a correction away, and how many the last whole window had. set and at: the newest start's step and the place that it sets the plane to (fill)
  function sane(s) { // build 254: are the numbers of step s's answer those of a plane? In build 253 they were not on Tony's phone: the first picture stood there and a tap started nothing. A place that is no number froze the page (the valley's code ran up to it without end). Now such an answer stops the steps, and the status line says it in a line that he can send
    const o = F.ring.at(G.ring, s), f = G.ring.f, v = Math.hypot(f[o + 4], f[o + 5], f[o + 6]), ok = f[o] > 0 && Math.abs(f[o + 1]) < 1e7 && Math.abs(f[o + 2]) < 1e7 && Math.abs(f[o + 3]) < 1e5 && v < 1e3;
    const far = s > HL.set && s < HL.set + 24 ? Math.hypot(f[o + 1] - HL.at[0], f[o + 2] - HL.at[1], f[o + 3] - HL.at[2]) : 0, rest = G.K[0] === 0 && s >= Math.max(8, F.nav.aim.set + 4); // far: a start sets the plane at its place, and the first answers after it find it there. rest: at home the plane is whole and still. An answer that breaks one of these two shows the line, and the steps go on
    if (ok && far < 5 && !(rest && (v > 1 || f[o + 15] > 0))) { if (HL.bad && s > HL.seen + 240) HL.bad = ''; return true; }
    HL.seen = s; HL.bad = 'The GPU gives wrong numbers. Step ' + s + ': the plane weighs ' + (1000 * f[o]).toFixed(1) + ' g, moves at ' + v.toFixed(2) + ' m/s, has ' + f[o + 15] + ' breaks and stands ' + far.toFixed(1) + ' m from its start.'; return ok;
  }
  const WINDOW = 240; // steps (Claude's number)
  let oops = ''; // build 336 (Tony's phone, 2026-12-30, 00:05Z: a black picture on the tree rescue's test page, with "used in submit while pending map" in the line): an error of the page's own code that comes back in each picture stops the picture between its two submits, and the GPU's line then names a buffer and not the place. So the line has the newest such error too, with its place
  function heard(e) { const x = e && (e.error || e.reason); if (!x) return; oops = (String(x.message || x) + ' at ' + String(x.stack || '').split('\n').filter((l) => /:\d+:\d+/.test(l)).slice(0, 4).map((l) => l.trim().replace(/^at /, '').replace(/[a-z-]+:\/\/[^\s)]*?(:\d+:\d+)/, '$1')).join(' < ')).slice(0, 320); }
  function stops(what, e) { HL.part = what; HL.out = performance.now(); globalThis.reportError(e); } // build 337: an error of the page's own code in a picture (submit): the steps go on, and the line names it for 3 s
  function health(now) { // build 254: once a refresh: the first GPU error, an answer with wrong numbers, or no answer for 8 s go to the status line
    if (now - HL.ts > 1000 || G.C.paused || G.testing || G.ring.newest !== HL.s || G.C.k !== HL.k) HL.t = now; HL.ts = now; HL.k = G.C.k; HL.s = G.ring.newest; // a step or an answer came, or the page was hidden
    if (G.C.k < HL.w0) { HL.w0 = G.C.k; HL.lost = 0; HL.often = 0; } else if (G.C.k - HL.w0 >= WINDOW) { HL.often = HL.lost > WINDOW / 4 ? HL.lost : 0; HL.w0 = G.C.k; HL.lost = 0; }
    let m = now - G.gpu.at < F.gpu.STAYS ? 'A GPU error: ' + G.gpu.say : HL.bad ? HL.bad : now - HL.out < 3000 ? HL.part + ' stops in the middle.' : HL.often ? 'The solve on this GPU gives wrong numbers. In ' + HL.often + ' of the last ' + WINDOW + ' steps its correction was thrown away, so the plane bends and breaks too little.' : F.hook.N.err ? 'The brush cannot start here, so the game has its older drawing and no trees: ' + F.hook.N.err : now - HL.t > 8000 ? 'The GPU gives no answer. Step ' + G.C.k + ', newest answer ' + G.ring.newest + ', ' + G.inFlight + ' submits out, ' + G.lostCount + ' resets.' : '';
    if (m && oops) m += ' An error in the page: ' + oops + '.';
    if (m) m += ' (' + F.BUILD.id + ', ' + G.gpu.name + '. Please send me this line.) ';
    if (m !== G.fault) { const st = G.el.status; if (m && !G.fault) HL.hid = st.hidden; if (m) st.hidden = false; else if (G.fault) st.hidden = HL.hid; G.fault = m; status(m + (G.said || '')); } // (build 338: a panel that the player had hidden hides again once the fault is over)
  }
  function restoreFrom(buf) { // a snapshot back into the flight, paused until a touch
    const k = F.snapshot.apply(buf, G.E, G.ring, G.K, G.rng);
    if (G.Wn.pk) { F.snapshot.picks(buf, G.Wn.pk); if (G.Gr && G.Gr.fly.margs && G.Wn.pk.bands > 0) G.Gr.fly.motor = F.keeper.motorOf({ pk: G.Wn.pk, grow: G.Gr.fly }); } if (G.Wn.pk) { G.St.hung.set(G.Wn.pk.guns); const w = new Float64Array(128); F.weigh.words(G.Wn.pk.guns, w); G.E.hung = F.weigh.read(w); } pickForget(); G.rankWant = 0; // build 203: the flight's band pickups, and the motor on its pool's share; the page's chases and its engines' count start again
    { const pt = F.snapshot.patch(buf), V = F.world.VAL; if (pt.scale !== V.scale || pt.at[0] !== V.at[0] || pt.at[1] !== V.at[1]) { V.scale = pt.scale; V.want = pt.scale; V.at = pt.at; G.Wn.Wd.valley = null; valleyStarts(); } patchApply(pt.ix, pt.iy, pt.mode); G.patchSent = null; } // build 199: the ground mesh and the world's scale at that step
    F.clock.reset(G.C, k); F.hear.reset(k); if (G.Sm) F.slowmo.reset(G.Sm); F.inputs.seek(G.I, k + 1); F.nav.reset(); G.C.paused = true;
    G.readAt = -1; G.readOut = -1; G.readLook = false; G.lookAt = -Infinity; F.stands.load(G.Sx, F.snapshot.stands(buf)); // build 144: the reads' schedule, and the plane as the newest read held it
    F.birds.reset(); F.birds.S.wave = F.snapshot.waves(buf); F.leave.reset(G.V); F.render.forget(G.R); // build 150: the sender starts again. Build 153: and the view's history, at any step that the flight goes to (build 150 left that to the draw's kernel, which saw only a way back to an older step)
    F.slide.reset(); if (G.Sp) { F.spider.reset(G.Sp, k); F.float.reset(G.Fl); F.crane.reset(G.Cr); F.snag.reset(G.Sg, G.Sp); } // build 156: and the spider, at her seat with a full load (her state is not in the snapshot; the log holds the parts that she sent)
    F.trim.reset(G.Tr, F.keeper.acts(G.K)); F.trim.ask(G.Tr); // build 161: the trim that acts is the keeper's own from the snapshot, and a new solve looks at the plane as it stands
    return k;
  }
  async function regrow(on) { // build 156: the growth on or off, and the flight at home in that plane, with the snapshot that the accept test's pace flight starts from
    setGrow(on); fresh(); await summary0(); await snapNow(); G.snap0 = G.snapNewest.buf.slice(0); restoreFrom(G.snap0);
  }
  async function snapNow() { G.snapAt = G.C.k; G.fn[F.FN.now] = performance.now(); submit(false, 0, false); await idle(); return G.snapNewest; } // a snapshot of the state as it stands
  async function warmup() { // rehearse every path once before play (spec 14.4): the summary, a snapshot, two steps, a draw and a restore
    fresh(); await summary0();
    await snapNow(); G.snap0 = G.snapNewest.buf.slice(0);
    G.fn[F.FN.now] = performance.now(); submit(false, 2, true); await idle();
    restoreFrom(G.snap0);
  }
  function save(now, sync) { // the newest whole snapshot into storage: the store copies it at once, then writes a chunk a frame; sync: every chunk now (the page hides)
    if (!G.up || !G.snapNewest || !F.store.ready() || G.arena || G.testing) return; // (up, build 399: the plane that waits behind the dart is not the player's flight, whose parts the dart carries on. arena, build 267: the combat test flies planes of its own, and the player's flight stays saved. Build 269: the accept test too)
    G.saveTime = now;
    const p = F.store.put('flight', G.snapNewest.buf, !!sync); p.then((ok) => { const e = F.store.error(); if (!ok && e && !G.noRoom) { G.noRoom = true; F.log.add('', 'This flight cannot be kept (' + e + '), so the next start is a new one.'); } }); // (build 408: up to build 407 nothing said so)
    const at = F.place.note(G, SK.t), crew = F.crew.save(G.Crew); const eye = F.rig.keep(); if (sync) { F.store.put('place', at, true); F.store.put('crew', crew, true); F.store.put('eye', eye, true); } else p.then((ok) => ok && F.store.put('place', at)).then((ok) => ok && F.store.put('crew', crew)).then((ok) => { if (ok) F.store.put('eye', eye); }); // and where the flight is, with the sky's time, in a save that outlives the snapshot's format (proc/place.js). And what the crew keeps (proc/crew.js), and where the view stands (proc/rig.js)
  }
  function leave() { // the page hides. After the save of what there is (above), the game draws once more, without a step, and asks for a snapshot of that same state. The picture is for the splash over the next start (proc/splash.js), and the flight goes on from there: up to build 394 it went on from up to 2 s earlier
    if (!G.run || G.testing || G.arena || !G.snapNewest || !F.store.ready() || F.splash.on()) return; const go = () => { if (!document.hidden || !G.run || G.testing || G.arena) return; G.snapAt = G.C.k; G.fn[F.FN.now] = performance.now(); submit(false, 0, true); G.left = { pic: F.splash.shoot(G.canvas) }; };
    if (G.inFlight < T.inFlight && !G.snapBusy) go(); else idle().then(go);
  }
  function keepLeft() { // that snapshot is whole (snapWhole). A player who is back by then flies on, and the next time the page hides counts
    const pic = G.left.pic; G.left = null; if (!document.hidden || G.testing || G.arena) return; save(performance.now(), true); if (pic) F.store.put('view', pic, true); // (the picture last, so it is never older than its flight)
  }
  let under9 = 0; // the pictures drawn under the splash so far
  function under() { // the splash stands over a start that goes on with a saved flight, until the picture under it is whole and the GPU has shown it. MOST9: so many pictures at the most
    if (++under9 < 3 || !(F.hook.whole() || G.fault || under9 > MOST9)) return; under9 = -Infinity; const go = () => { past('seen'); F.splash.open(); }; G.gpu.dev.queue.onSubmittedWorkDone().then(go, go);
  }
  async function readState() { // the GPU state a snapshot keeps, read back (tests only)
    const dev = G.gpu.dev, b = dev.createBuffer({ size: F.engine.stateSize(G.E), usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }), enc = dev.createCommandEncoder();
    F.engine.copyState(G.E, enc, b, 0);
    dev.queue.submit([enc.finish()]); await b.mapAsync(GPUMapMode.READ);
    const out = b.getMappedRange().slice(0); b.unmap(); b.destroy(); return out;
  }

  function watchLoss(dev) { dev.lost.then(function (info) { if (G.gpu && G.gpu.dev === dev && !G.expectLoss) recover('the device was lost: ' + (info.message || info.reason)); }); }
  async function recover(why) { // a new device, then the flight from its newest snapshot, paused until a touch
    G.run = false; G.lostCount++;
    F.log.add('', 'The GPU reset (' + why + '). The flight goes back to its newest snapshot.');
    const snap = G.snapNewest ? G.snapNewest.buf : null;
    G.gpu = await F.gpu.open(G.canvas, G.test);
    await build();
    watchLoss(G.gpu.dev);
    if (snap) restoreFrom(snap); else { fresh(); await summary0(); }
    G.run = true;
  }
  function patchApply(ix, iy, mode) { // build 199: the ground mesh with its corner at cell (ix, iy) and of this mode, on the CPU (G.Wn.mesh), in the step's world (the GPU's uniform) and in the picture
    F.world.patch(G.Wn, ix, iy, mode); F.engine.setMesh(G.E, G.Wn.mesh); if (G.R) F.render.ground(G.R);
  }
  const PF = new Float64Array(3);
  function patchFollow() { // build 199: the mesh that the plane wants (proc/world.js's patchFor), as an input at the next step to record, once: home's flat mesh at home and in the throws, and in a
    // cruise in the valley the one round the plane's middle (the newest summary's), and kept there after it stops
    if ((!G.I.live && !G.followLog) || G.ring.newest < 0) return; // (followLog: the accept test's pace flight, whose log is not live, writes the mesh's moves into its log too)
    const g = G.Wn.grow ? G.Wn.grow.glide : G.Wn.glide, road = !!(g && g.valley && g.road), mode = G.K[1] === 3 && g && g.valley && (G.K[0] !== 0 || road) ? 1 : 0, o = F.ring.at(G.ring, G.ring.newest), f = G.ring.f;
    if (mode === 1 && G.K[0] !== 0 && G.ring.newest <= G.K[3]) return; // a cruise's start (K[3]): the plane's place in the valley comes with the first answer after it, and the mesh waits for it (else it moves twice)
    const home = mode === 1 && G.K[0] === 0; // build 202: at home before a start on the road, the mesh waits under the start's place, so the start sets the plane on the road's own ground (home has no gravity)
    F.world.patchFor(G.Wn, home ? g.c[0] : f[o + 1], home ? g.c[1] : f[o + 2], mode, PF, home ? g.c[2] : f[o + 3]);
    const M = G.Wn.mesh, ps = G.patchSent; if (PF[0] === M.ix && PF[1] === M.iy && PF[2] === M.mode) { G.patchSent = null; return; }
    if (ps && ps.step > G.C.k) return; // one waits for its step
    if (F.inputs.insert(G.I, G.C.k + 1, 11, PF[0], PF[1], PF[2])) G.patchSent = { step: G.C.k + 1 };
  }
  function scaleApply() { // build 199: the world's scale that the options want acts at home (it moves the valley under a flight): the valley and the cruise's starts in it again
    const V = F.world.VAL; if (G.back && G.K[0] !== 0) { G.back = null; valleyStarts(); } // the flight that goes on from a saved place (proc/place.js) has started: the next one starts at the house again
    const sized = V.want !== undefined && V.want !== V.scale, moved = !G.back && (V.at[0] !== 0 || V.at[1] !== 0); if (G.K[0] !== 0 || !(sized || moved)) return; // moved: home puts the valley back in its own place in the world
    if (sized) V.scale = V.want; if (moved) V.at = [0, 0]; G.Wn.Wd.valley = null; G.Wn.mesh.mode = -1; valleyStarts(); // -1: the ground mesh holds the valley as it was, so patchFollow lays it again, also in the same place
  }
  function capsSync() { // build 202: the world's capsules changed (a new valley at a new scale moves the start's tree: proc/world.js's treeCaps): the step's world and the picture again, before the next steps
    const Wd = G.Wn && G.Wn.Wd; if (!Wd || !G.E || Wd.capsVer === G.capsSeen) return; G.capsSeen = Wd.capsVer; F.engine.setCaps(G.E); if (G.R) F.render.world(G.R);
  }
  function valleyStarts() { // build 199: a cruise of the game starts in the valley (proc/world.js's valleyStart); the whole plane's sky start stays the accept test's (G.Wn.glide), with its valley start beside it
    // Build 202 (Tony's call A, 11:49): the game's cruise starts at rest on the road under the start's tree (proc/world.js's roadStart); its start in the air over the valley stays beside it (glideAir) for the accept test's flights
    if (G.back) { const V = F.world.VAL, at = F.place.shift(G.Wn, G.back); if (at[0] !== V.at[0] || at[1] !== V.at[1]) { V.at = at; G.Wn.Wd.valley = null; } } // back: the saved place that the next start goes on from (proc/place.js)
    if (G.Gr && G.Gr.fly.glideSky) { G.Gr.fly.glideAir = F.world.valleyStart(G.Wn.Wd, G.Gr.fly.glideSky); G.Gr.fly.glide = G.back && !G.back.road ? F.place.start(G.Wn, G.Gr.fly.glideSky, G.back) : F.world.roadStart(G.Wn.Wd, G.St, (i) => !!G.Gr.built[i], G.Gr.fly.glideSky.trim, G.back ? G.back.s : undefined); }
    if (G.Wn.glide) G.Wn.valleyGlide = F.world.valleyStart(G.Wn.Wd, G.Wn.glideSky || G.Wn.glide);
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(G.canvas.clientWidth * dpr)), h = Math.max(1, Math.round(G.canvas.clientHeight * dpr));
    if (G.canvas.width !== w || G.canvas.height !== h) { G.canvas.width = w; G.canvas.height = h; }
    pipPlace();
  }
  function pipPlace() { // build 198: the bird camera's window's place on the canvas (px), from its frame on the page (#pip), inside the frame's border. On a resize, and when the buttons above it change
    const el = G.el.pip, rc = G.pipRect; if (!el || el.hidden || !G.canvas.clientWidth) { rc.w = 0; rc.h = 0; return; }
    const b = el.getBoundingClientRect(), c = G.canvas.getBoundingClientRect(), sx = G.canvas.width / c.width, sy = G.canvas.height / c.height, bw = el.clientLeft, bh = el.clientTop;
    rc.x = Math.max(0, Math.round((b.left + bw - c.left) * sx)); rc.y = Math.max(0, Math.round((b.top + bh - c.top) * sy));
    rc.w = Math.max(0, Math.min(G.canvas.width - rc.x, Math.round(el.clientWidth * sx))); rc.h = Math.max(0, Math.min(G.canvas.height - rc.y, Math.round(el.clientHeight * sy))); F.nav.cover({ side: 1 - rc.x / G.canvas.width, head: (rc.y + rc.h) / G.canvas.height }); // (the view keeps the wing tips out of the upper corners: proc/nav.js)
  }
  function pipShow(on) { // build 198: the window's frame shows with the window; the eye starts again each time it shows
    if (G.pipOn !== on && G.el.pip) { G.pipOn = on; G.el.pip.hidden = !on; if (on) F.pip.reset(); pipPlace(); }
    return on;
  }

  let PL = null; // the design that stands (proc/grow.js's plane)
  function growth(name, form) { // build 156 (build 383: in a function of its own, since the plane that the dart brings starts grown: handOver): the growth. The start plane (the design's middle), its image for home with its lattice, the order of the parts, each prop's pull (the pull that holds the whole design level), and the start plane's own trim with that pull
      const B = PL, St = G.St, g = F.PHYS.g, grown = St.forms > 1 && form > 0, first = F.grown.start(St), built = grown ? F.grown.whole(St, form) : first, vane = G.dress ? F.loot.dress(St, G.dress) : null /* build 343: the page's address asks for a plane in feathers (boot) */, img = F.grown.image(St, built, grown ? form : 0, null, null, vane); img.La = F.air.solved(G.Air, St, img); const gt = G.Wn.glide.trim, ma = F.motor.margs(B, St, G.Air, gt), mo = F.motor.make(ma); G.Tr.V0 = F.motor.ends(mo);
      const zs = (b) => F.grown.props(St, b).map((j) => St.pos[j * 4 + 2]), pull = F.air.design(G.Air, St).pull, vw = F.air.view(G.Air, St, built, img.mrk, vane), lv = F.trim.level(G.Tr, { on: built, c: img.c, M: img.M, mrk: img.mrk, vane: vane }, pull), tr = lv.r; // build 166: a cruise starts in level flight, on the pull that holds the start plane's height (lv.pull). Builds 163 to 165 started on the whole design's own pull, on which the start plane of a plane of hulls sinks
      G.Gr = { form: grown ? form : 0, built: first, img: img, rk: F.grown.ranks(St, first), rkWhole: F.grown.ranks(St, F.grown.whole(St)), fly: { name: name, props: F.grown.props(St, built).length, pull: pull, pull0: lv.pull, glideSky: tr.ok ? F.trim.start(tr, G.Wn.Wd) : F.air.start(G.Air, St, G.Wn.Wd, { model: vw.model, cg: img.c, zs: zs(built), pull: pull, M: img.M }), glide: null, act: tr.ok ? F.trim.numbers(tr) : null } }; // act (build 161; build 244: all twelve numbers): the start plane's auto trim, which the keeper takes at a cruise's start. Build 163: a cruise starts at that trim's own flight (its speed, its pitch, its path), and its attack is where the first solve's search starts in flight. A start plane with no balance starts at its rigid flight with flat strips, as before
      { const lf = ma.at || []; G.Gr.fly.motor = mo; G.Gr.fly.margs = ma; G.Gr.fly.eng0 = Math.max(1, F.grown.engines(St, built, null)); G.Gr.fly.mask0 = F.grown.mask(St, built, null); G.Gr.fly.ent = F.grown.places(St).ent; G.Gr.fly.level0 = tr.ok ? tr.level : lv.pull * Math.max(1, G.Gr.fly.props); G.Gr.fly.bands0 = B.bands * G.Gr.fly.eng0; mo.g = tr.ok ? tr.gear : 1; G.Gr.fly.lever0 = F.motor.leverFor(mo, lv.pull, mo.full, tr.ok ? tr.V : gt.V);
        const two = lf.length > 1 ? F.motor.carry(ma, lf[1], 2) : 0; G.Gr.fly.endless = lf.map((q, e) => (e === 0 ? Math.ceil(two / 2) : e === 1 ? two : F.motor.carry(ma, lf[e], e + 1))); if (grown) G.Gr.fly.bands0 = Math.max(G.Gr.fly.bands0, G.Gr.fly.endless[G.Gr.fly.eng0 - 1] || 0); /* build 357: a plane that starts grown has the bands of its endless flight, as its player has by then. With the design's 4 for each engine the one with two engines sank after 7 s */ } // endless (build 206): the bands of endless flight at each count of engines (one engine: half of what two take), which the pool holds at the least with the part limits off
      // Build 205: lf, the level flight of the plane with each count of engines and its cabin (proc/air.js's cruise), for those bands and for what each engine must pull then (needs) // build 203: margs, the motor's numbers; eng0 and bands0, the start's pool (the design's bands for each of the start plane's engines)
      valleyStarts(); // build 199: the game's cruise starts in the valley // build 164: the engine. Each prop's motor is matched to the whole design's glide with flat strips (its strands, its prop), with the design's bands. A cruise starts at the lever at which a full band pulls the level pull at the start plane's speed
  }
  async function plant(name, form, long) { // long: see stand. form (build 357): the flights start with the plane whole in this form (proc/grow.js's forms: 2 two engines and the cabin, 8 five and the cabin), as the player's plane stands once it has grown so far, and not with the start plane (the combat test's planes; Tony, 2026-12-30: "Combat tests should run at 2 props and cab and at 5 props and cab."). build 157: the page's plane. A stage of the family (proc/grow.js) becomes the engine's frame, with its blocks, its air, its growth (the start plane: its middle), its
    // jobs and a new engine and renderer on the device, and the flight stands at home in the start plane, paused, as a warm-up leaves it. The game plants its plane (GAME) at its start. The
    // accept test plants the big daddy for its own flights, and the game's plane again at its end. The plane before goes with its GPU buffers, its snapshots and its input log: none of
    // them fits another frame. The engine's pipelines stay (particle/engine.js keeps them with the device)
    const again = !!G.E; G.back = null; F.world.VAL.at = [0, 0];
    G.run = false; if (again) await idle();
    status('Making the ' + name + '\'s frame, its blocks and its air...'); await new Promise((r) => setTimeout(r, 0)); // the status line shows before the work
    const B = F.grow.plane(name); G.St = F.frame.make(B); F.blocks.of(G.St); G.Wn = F.world.numbers(G.St); // build 130: the frame with the flaps' strips, its box placed on the air's lattice (proc/grow.js's plane)
    G.Air = F.air.make(B, G.St); G.Tr = F.trim.make(G.St, G.Air); G.Wn.glide = F.trim.glide(G.Tr, G.Wn.Wd); G.Sx = F.stands.make(G.St); G.Sm = F.slowmo.make(G.St); G.T = F.touch.make(G.St, G.Sx); G.Gun = F.gunner.team.make(G.St); F.gunner.team.hear(G.Gun, F.hear.gun); G.Fire = F.fire.make(G.St); G.Gun.S.fire = G.Fire; G.Gun.S.boom = blastHere; G.Crew = F.crew.make(G.St); G.Camp = F.camp.make(); F.nav.visit(G.Camp.view); G.Suds = F.suds.make(G.St); G.Lamp = F.lamp.make(G.St); G.Stir = F.stirling.make(G.St); G.Owl = F.owl.make(G.St); G.Tape = F.tape.make(G.St); G.Hook = F.gearhook.make(G.St); G.Pins = F.pins.make(G.St); G.Kite = F.hawkkite.make(G.St); G.Pop = F.popper.make(); G.Spark = F.sparkler.make(); G.Cap = F.bottlecap.make(); G.Glue = F.glueboard.make(G.St); G.Tow = F.tow.make(G.St); F.nav.plane(G.St, G.Sx, G.Wn); F.pip.plane(G.St, G.Sx); // build 131: the air's tables for the GPU, and the glide's start at the rigid trim (Tony's call A, 2026-12-11)
    PL = B; growth(name, form);
    if (again) { // the plane before: its engine, its renderer and the frame loop's small buffers
      F.engine.destroy(G.E); if (G.R) F.render.destroy(G.R); G.E = null; G.R = null; // (build 399: a start that was cut off may have no picture yet)
      for (const st of G.stages) { st.buf.destroy(); st.sum.destroy(); } for (const rs of G.reads) rs.buf.destroy(); if (G.snapStage) G.snapStage.destroy(); if (G.qs) { G.qs.destroy(); G.qres.destroy(); G.qs = null; G.qres = null; }
      G.snaps = []; G.snapNewest = null; G.snapPending = null; G.snapPendingK = -1; G.snap0 = null; G.snapAt = -1; G.grow = false; G.Sp = null;
    }
    if (long) F.hook.ahead(G); await build(long);
    setGrow(true); // build 156: the game starts with the start plane
    G.plane = name; F.inputs.clear(G.I); // no input of a flight before acts on this plane
    await warmup();
  }

  async function setOff() { // the plane that waits on the road stands there, and its flight has begun: the first touch, and its steps up to the first answer, with no picture from home between (build 319's, after the self test's show)
    const g = G.Wn.grow.glide; F.world.patchFor(G.Wn, g.c[0], g.c[1], 1, PF, g.c[2]); F.inputs.insert(G.I, G.C.k + 1, 11, PF[0], PF[1], PF[2]); F.inputs.insert(G.I, G.C.k + 2, 2, 0, 0, 0); for (let i = 0; i < T.lag + 4; i++) { G.fn[F.FN.now] = performance.now(); submit(false, 1, false); await idle(); }
  }
  async function handOver(h) { // build 383 (spec 4.2, points 6 and 7): the plane of the parts h that the dart brought (proc/paper.js) stands at rest on the road below its tree. The largest whole plane that they make starts whole, and the parts that are left go into the stock, from which the spider builds on
    const own = G.Gr, f = F.paper.form(G.St, h, F.device.holds()); if (f) growth(GAME, f); else valleyStarts(); await regrow(true); G.C.paused = false; await setOff();
    const pk = G.Wn.pk, [a, b] = F.paper.stood(G.St, G.Gr.img); pk.sticks = Math.max(pk.sticks, h.sticks - a); pk.paper = Math.max(pk.paper, h.paper - b - (h.worn || 0)); pk.bands = Math.max(pk.bands, h.bands); pk.blades = Math.max(pk.blades, h.blades); pk.grew = pk.rank > 1; if (h.loot) F.loot.load(pk, h.loot, 0); if (G.Gr.fly.margs) G.Gr.fly.motor = F.keeper.motorOf(G.Wn);
    const buf = (await snapNow()).buf.slice(0); if (f) { G.Gr = own; await regrow(true); } restoreFrom(buf); G.C.paused = false; // Home leads to the first plane again, as from any flight that has grown
  }
  async function warp(P, clear) { // build 384 (Tony, 2026-12-30: "Put the warp in the options."): the flight goes on at the place P of the valley (proc/warps.js), with its parts (as handOver has them) and at its wave. clear: it keeps trees and rocks off the start
    if (!G.E || !G.run || G.testing || G.arena || G.show) return false; G.run = false;
    try { await idle(); const h = F.paper.count((await snapNow()).buf), wave = F.birds.S.wave; F.inputs.clear(G.I); G.back = P; valleyStarts(); clear(); await handOver(h); F.birds.S.wave = wave; status(P.say); } finally { G.run = true; } return true;
  }

  function reset() { // build 408 (Tony, 2026-12-31, 14:27 UTC: "I need a reset button in the options, it should boot a clean boot without the loading."): the game starts as on its first day, with no saved flight to load: the flight, the crew, the cards, the first flight, the story and Charlotte's house. The options stay, and what the game knows of this device's GPU, so no check runs again [Claude's reading]
    G.up = G.run = false; F.store.clear(['cards', 'first', 'story', 'dart']); F.paper.fresh(); location.reload(); // (up, run: the page hides as it goes, and a flight that is over is not kept again)
  }

  const AT = {}, SLOW = [0, 0, 0, 0]; // build 399: when each part of this page's start was through (ms since the page opened), and the refreshes of more than 50 ms while the dart flew: how many and the longest, before the plane stood ready and after
  const past = (k) => { if (AT[k] === undefined) AT[k] = performance.now(); F.splash.mark(k); }; // (the letters over the splash go by some of them)
  function began() { // the start in one line, for the reports
    const NAMES = { gpu: 'the GPU', work: 'the page\'s own work', open: 'the opening', ready: 'the plane ready', tree: 'the dart at the tree', run: 'the flight', seen: 'its whole picture', dart: 'the dart\'s page', made: 'its scene', drawn: 'its first picture' }, all = Object.assign({}, AT, F.paper && F.paper.at), l = Object.keys(all).sort((a, b) => all[a] - all[b]).map((k) => NAMES[k] + ' ' + (all[k] / 1000).toFixed(1));
    return F.store.tells() + '\nthe start (' + (F.splash.how() || 'the plane') + ', s after the page opened): ' + l.join(', ') + (AT.open === undefined ? '' : ' | refreshes over 50 ms while the dart flew: ' + SLOW[0] + (SLOW[0] ? ' (the longest ' + SLOW[1].toFixed(0) + ' ms)' : '') + ' before the plane was ready, ' + SLOW[2] + (SLOW[2] ? ' (' + SLOW[3].toFixed(0) + ' ms)' : '') + ' after');
  }
  function beats() { // while the dart flies: its refreshes
    let last = 0; document.addEventListener('visibilitychange', () => { last = 0; }); /* (build 410: a hidden page is no slow refresh. Tony's log of build 403 had one of 75154 ms) */ const beat = (t) => { if (AT.tree !== undefined) return; const d = t - last, i = AT.ready === undefined ? 0 : 2; if (last && d > 50) { SLOW[i]++; SLOW[i + 1] = Math.max(SLOW[i + 1], d); } last = t; requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  }
  async function stand(long) { // build 399: the GPU, and on it the game's plane with its picture and each path rehearsed once: all that a flight needs. It returns why there is no GPU, or ''. long (only behind the dart): it is told once the page's own long work is done. The pipelines are left then, and they come few at a time (proc/gpu.js's calm)
    status('Opening the GPU...'); await new Promise((r) => setTimeout(r, 0)); // the status line shows before the work
    try { G.gpu = await F.gpu.open(G.canvas, G.test); } catch (e) { if (long) long(); return 'No WebGPU here: ' + e.message; }
    past('gpu'); const gpu = G.gpu; if (long) gpu.most = F.gpu.calm(gpu.dev); await Promise.race([plant(GAME, undefined, long), gpu.dev.lost.then(() => { gpu.gone = true; })]); if (!gpu.gone) past('ready'); return '';
  }
  async function behind(how) { // build 399 (Tony, 2026-12-30: "It locked up funny switching from dart t bigger plane"): the paper start. Up to build 396 the game asked for its GPU once the dart had come to the tree, so all of a start's work stood between the dart and the plane: some 10 s on a phone, and at a build's first start 19 s more. Now the game makes itself ready while the dart flies over it.
    // The page's own long work comes under the splash, and the opening waits for it, so the dart flies without a stop. The GPU's part comes a little at a time while she packs. It returns what the dart brought to the tree, or null, and why there is no GPU
    let done = null; const long = new Promise((r) => { done = () => { past('work'); r(); }; }), flown = F.paper.fly(G, how, await F.store.get('flight'), () => long.then(() => { past('open'); beats(); if (G.gpu && G.gpu.most) G.gpu.most(CALM); }), () => made);
    const made = stand(done).then((why) => [why, null], (e) => ['', e]); const hand = await flown; past('tree'); if (G.gpu && G.gpu.most) G.gpu.most(Infinity); let [why, e] = await made; if (G.gpu && G.gpu.gone) { e = null; why = await stand(null); } /* (the phone took the GPU back while the dart flew) */ if (e) throw e; return [hand, why];
  }
  async function boot() {
    const $ = (id) => document.getElementById(id); F.splash.mark('page');
    G.canvas = $('cv'); G.el.status = $('status');
    G.el.pip = $('pip'); G.el.pipSay = $('pipSay'); // build 198: the bird camera's window
    if (G.el.pip) { ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => G.el.pip.addEventListener(n, (e) => pipTouch(e, i))); G.el.pip.addEventListener('contextmenu', (e) => e.preventDefault()); if (window.ResizeObserver) new ResizeObserver(function () { pipPlace(); }).observe($('top')); }
    F.perf.attach(G.P, $);
    window.addEventListener('resize', resize); window.addEventListener('error', heard); window.addEventListener('unhandledrejection', heard);
    G.canvas.addEventListener('pointerdown', function (e) { // a touch: it resumes a paused flight; in a glide it takes the flap it lands near (proc/touch.js); or it goes to the logic: a throw, or home.
      if (G.testing) return; // the accept test owns the input while it runs (build 133): a finger on the screen then changed a test's flight
      if (G.show) { G.show.skip = true; return; } // build 319: a tap ends the self test's show (proc/device.js)
      if (G.C.paused) { G.C.paused = false; G.said = ''; return; }
      if (G.I.live && flying() && F.towhand.down(e.pointerId, e.offsetX, e.offsetY)) { G.canvas.setPointerCapture(e.pointerId); return; } // a finger on the grapple aims it (proc/towhand.js)
      if (G.I.live && flying()) F.touch.tapDown(G.T, e.pointerId, e.offsetX, e.offsetY, e.timeStamp); // it may be a tap (build 141: two taps on the plane cut it). The event's own time: a busy frame does not stretch a tap
      if (G.I.live && flying() && F.shove.down(G.Sh, G.T, e.pointerId, e.offsetX, e.offsetY, G.canvas.clientWidth, G.canvas.clientHeight, F.nav.vp, G.ring, G.fn, performance.now())) { G.canvas.setPointerCapture(e.pointerId); return; } // a finger on the nose (proc/shove.js)
      if (G.I.live && flying() && F.touch.down(G.T, e.pointerId, e.offsetX, e.offsetY, G.canvas.clientWidth, G.canvas.clientHeight, F.nav.vp, F.nav.eye, G.ring, G.fn, performance.now() / 1000)) { G.canvas.setPointerCapture(e.pointerId); return; }
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now());
    });
    G.canvas.addEventListener('pointermove', function (e) { if (F.towhand.move(e.pointerId, e.offsetX, e.offsetY)) return; F.touch.tapMove(G.T, e.pointerId, e.offsetX, e.offsetY, G.canvas.clientWidth, G.canvas.clientHeight); if (F.shove.move(G.Sh, e.pointerId, e.offsetX, e.offsetY, G.canvas.clientWidth, G.canvas.clientHeight)) return; F.touch.move(G.T, e.pointerId, e.offsetX, e.offsetY, G.canvas.clientWidth, G.canvas.clientHeight, F.nav.vp, F.nav.eye, G.ring, G.fn); });
    const lift = function (e) { // a finger lifts: its surface goes back to its trim, and a double tap on the plane in a glide cuts it (build 141). A cancel is no tap, and it forgets a first tap
      if (F.towhand.up(e.pointerId, e.offsetX, e.offsetY, e.type !== 'pointerup')) return; F.shove.up(G.Sh, e.pointerId); F.touch.up(G.T, e.pointerId);
      const W = G.canvas.clientWidth, H = G.canvas.clientHeight, t = e.type === 'pointerup' ? e.timeStamp : Infinity, mine = e.pointerId === G.T.tap[0];
      const tapped = F.touch.tapUp(G.T, e.pointerId, t, W, H); if (G.Fire && G.Fire.lab && mine && t !== Infinity && G.T.tap[4] === t && G.I.live && !G.testing && fireTap(G.T.tap[5], G.T.tap[6])) { G.T.tap[4] = -1; return; }
      if (tapped && !G.testing && G.I.live && flying()) { const x0 = F.touch.cutPlace(G.T, G.T.tap[2], G.T.tap[3], W, H, F.nav.vp, G.ring, G.fn); if (x0 === x0) F.inputs.push(G.I, 5, x0, 0, 0, performance.now()); }
      else if (mine && t !== Infinity && G.T.tap[4] === t && G.I.live && flying() && !G.testing && (F.cardgame.tap(G.T.tap[5], G.T.tap[6]) || crowTap(G.T.tap[5], G.T.tap[6]))) G.T.tap[4] = -1; // build 237
      else if (mine && t !== Infinity && G.T.tap[4] === t && !G.testing && G.I.live && flying()) { const c = pickTap(G.T.tap[5], G.T.tap[6]); if (c >= 0) { G.T.tap[4] = -1; pickSend(c); } else gunTap(G.T.tap[5], G.T.tap[6]); } // build 203: a tap on a band pickup's marker takes it (and it is no first tap of a cut)
    };
    G.canvas.addEventListener('pointerup', lift); G.canvas.addEventListener('pointercancel', lift);
    window.addEventListener('keydown', function (e) { if (F.birds.S.deal) { if (e.code === 'Escape') F.shopview.shut(false); } else if (e.code === 'Space' && G.show) G.show.skip = true; else if (e.code === 'Space' && !G.testing) { if (G.C.paused) G.C.paused = false; else F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); } });
    document.addEventListener('visibilitychange', function () { // a hidden page: save the flight. Build 147: count it and time it, so a report can tell a pause of the phone from a slow frame
      const t = performance.now();
      if (document.hidden) { G.hides++; G.hidAt = t; if (G.hidFirst < 0) G.hidFirst = t; G.hidLog.push([t, -1]); if (G.hidLog.length > 64) G.hidLog.shift(); save(t, true); leave(); } else if (G.hidAt >= 0) { G.hidMs += t - G.hidAt; G.hidAt = -1; if (G.hidLog.length) G.hidLog[G.hidLog.length - 1][1] = t; } // build 203: and each time hidden, for the accept test's limits (test/accept.js's vis)
    });
    $('full').onclick = function () { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(function () { status('This browser keeps the page out of full screen.'); }); };
    document.addEventListener('fullscreenchange', function () { const on = !!document.fullscreenElement, b = $('full'); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); b.querySelector('path').setAttribute('d', on ? 'M9 4 V9 H4 M20 9 H15 V4 M15 20 V15 H20 M4 15 H9 V20' : 'M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15'); }); // build 232: a picture on the options' top bar, its corners outward to fill the screen and inward to leave
    F.shove.attach($('shove')); F.grip.attach($('tea'), $('grip'), $('gripHand')); // build 244: the sign of a finger on the plane
    F.birdview.attach($('ui'), G.el.pip); F.tags.attach($('ui'), G.el.pip); F.shopview.attach($('ui'), SHOP); F.fishview.attach($('ui')); G.birdSeed = Math.floor(Math.random() * 1e6); // build 237: the birds' marks. The seed: which birds this page's flights meet
    F.jump.attach($('ui'), () => (G.Crew ? G.Crew.board : null)); // Gerald's shield (proc/jump.js)
    F.says.attach(G); // the crew's talk
    F.first.attach($('ui')); G.waypoint = F.waypoint.make($('ui'), $('ui').firstChild); F.signs.attach($('ui')); F.log.attach($('ui'), $('bottom'), G.el.status); // and their status icons (proc/signs.js)
    F.cardgame.attach($('ui'), $('cardDeck'), $('cardBin')); F.towhand.attach($('ui'), { U: () => G.Tow, W: BW, gun: () => { const p = G.Tow.foot; return planeSees(p[0], p[1], p[2] + 0.03); }, see: (p) => { F.touch.screen(G.T, F.nav.vp, p[0], p[1], p[2], G.canvas.clientWidth, G.canvas.clientHeight); return G.T.s; }, live: () => BW.flying && !G.testing && !G.C.paused && G.I.live && !!G.T && G.T.o >= 0, tell: (t) => F.cardgame.tell(t), shot: (U) => TX.say('shot', U.at) }); // the grapple
    G.el.send = $('sendBird'); G.el.send.onclick = function () { if (BW.flying && !G.testing && !G.C.paused) F.birds.call(BW); };
    if ($('grows')) $('grows').onclick = F.device.again; // build 410 (Tony's call B): the show of the growing plane
    if ($('paper')) $('paper').onclick = function () { F.paper.press(G); }; // build 383: Paper start, or Skip dart while the dart flies
    { const b = $('reset'); let t = 0; const off = () => { clearTimeout(t); t = 0; b.textContent = 'Reset'; }; if (b) b.onclick = () => { if (t) { off(); reset(); } else { b.textContent = 'Tap again'; t = setTimeout(off, SURE); } }; } // build 408: it takes a second tap, since nothing brings the old flight back
    const test = (id, run) => { $(id).onclick = () => { if (G.up) run({}); else { G.first = run; if (G.show) G.show.skip = true; status('The test starts as soon as the plane stands.'); } }; }; test('accept', F.accept.run); test('combat', F.combat.run); test('weapons', F.weapons.run); // (build 399: a test before the plane stands waits for it. The accept test of build 396 took the plane away while its picture was still made, and stopped there with an error.) build 267: the birds' fights on their own (test/combat.js), and build 386: a round for each weapon (test/weapons.js)
    F.hear.attach(); F.music.attach('music/'); // build 226: the sound starts with the first touch. Build 228: the music too
    F.warps.attach($('warps'), $('opts')); F.opts.attach(G, $); F.page.attach(); // build 312: the page's paper and ink, once all of its controls stand. Build 181: the options (proc/opts.js): the time's two pips and the frame rate
    G.el.skel = $('skel'); G.el.skel.onclick = function () { G.skel = !G.skel; G.el.skel.textContent = G.skel ? 'Paper' : 'Skeleton'; }; // build 147: the sticks alone, with no paper over them (Tony: "leave a switch so we can see full skeleton xray")
    G.el.sup = $('super'); G.el.supPc = $('superPc'); G.el.wind = $('wind'); G.el.windPc = $('windPc'); G.el.pks = []; G.el.pkBox = $('picks'); G.el.levs = $('levers'); G.el.lev = $('lever'); G.el.levNum = $('leverNum'); G.el.levHas = $('leverHas'); G.levTold = -1e9; G.levHad = NaN; // build 164: the throttle
    if (G.el.lev) G.lev = throttle(G.el.lev, G.el.levNum, -1); G.el.minis = $('minis'); G.minis = []; minis(); // build 215: and the engines' own
    G.el.engs = $('engs'); try { G.engsOpen = localStorage.getItem('fbf.engines') !== '0'; } catch (e) { G.engsOpen = true; } if (G.el.engs) G.el.engs.onclick = function () { G.engsOpen = !G.engsOpen; try { localStorage.setItem('fbf.engines', G.engsOpen ? '1' : '0'); } catch (e) { /* kept for this page's life */ } }; // the pill (Tony: "They have a little hide throttled pill that hides and shows them.")
    G.rankWant = 0; F.chest.on.open = (which) => F.inputs.push(G.I, 26, 1, which, 0, performance.now()); F.dials.on.rank = rankPush; F.dials.on.hand = F.rig.hand; F.dials.on.picks = (c, pt) => { const V = G.Wn.Wd.valley, pk = G.Wn.pk; return pk && pickOn() && !F.pickups.taken(pk, c) && PKR.pend.indexOf(c) < 0 && F.pickups.at(V, c, pt) ? F.pickups.kindOf(V, c, PKR.gift.get(c) || 0) : -1; }; // build 219: the player's rank. Build 260: the instruments ask for it, for a turn of the view, and for what hangs near
    G.supShown = -2; G.windShown = -9; // build 156: the spider's Super build (build 157's name). Build 200: the super wind's button
    G.el.sup.onclick = function () { if (!G.testing && !G.C.paused && flying() && G.Sp) F.spider.superBuild(G.Sp, G.C.k); };
    if (G.el.wind) G.el.wind.onclick = function () { if (!G.testing && !G.C.paused && flying()) F.inputs.push(G.I, 12, 0, 0, 0, performance.now()); }; // build 200: a press of the super wind, into the log at the next step to record; the logic takes it while it is ready
    { const st = $('status'), rep = $('report'), bS = $('hidePanels'), bR = $('hideReport'), mem = (v) => { try { if (v === undefined) return localStorage.getItem('fbf.hidePanels') === '1'; localStorage.setItem('fbf.hidePanels', v ? '1' : '0'); } catch (e) { return false; } return v; }; // build 167: the status panel hides and shows again (build 232: the metrics' panel is in the options now), and the accept report on its own (Tony: "two panels of metrics covering my page. Make them hideable"). The panels' choice stays across visits
      const showS = (off) => { st.hidden = off; bS.textContent = off ? 'Show status' : 'Hide status'; bS.setAttribute('aria-pressed', off ? 'true' : 'false'); };
      showS(mem() === true); bS.onclick = function () { const off = !st.hidden; showS(off); mem(off); };
      bR.onclick = function () { const off = !rep.hidden; rep.hidden = off; bR.textContent = off ? 'Show report' : 'Hide report'; bR.setAttribute('aria-pressed', off ? 'true' : 'false'); }; } // (the accept test shows its new report and this button: test/accept.js)
    G.el.home = $('home'); G.el.home.onclick = function () { if (!G.testing && !G.C.paused && G.K[0] !== 0) F.inputs.push(G.I, 4, 0, 0, 0, performance.now()); }; // home from any flight (build 135): a cruise has no other end
    const qs = new URLSearchParams(location.search); if (qs.get('feathers') !== null) G.dress = F.loot.RANK[F.loot.RANK.length - 1]; // build 343 (Tony, 2026-12-30: "Add it"): the page's address with ?feathers starts each flight with the plane all in feathers, the golden eagle's (build 358; a merlin's before), to feel at once what a plane gets to square by square
    if (!G.dress) await F.store.open(); // (that page keeps nothing: the player's own flight stays saved as it is)
    { const V = F.world.VAL; if (V.want !== undefined) V.scale = V.want; } // build 399: the valley at the options' scale from the start. Up to build 396 it was made at its own scale first, and again at the first moment at home (scaleApply)
    const how0 = F.splash.how(), dart = !!how0 && how0 !== 'back' && !globalThis.FIRSTPLANE; let hand = null, why0 = ''; if (dart) [hand, why0] = await behind(how0); else { if (how0 && how0 !== 'back') hand = { sticks: 560, paper: 260, bands: 12, blades: 6, s: 1523 }; why0 = await stand(null); } /* (FIRSTPLANE: the first flight's test page with no dart, first/build.py) */ // build 383: the paper start (proc/paper.js). Build 399: the game stands ready behind it. hand: what the dart brought to the tree. back: the saved flight goes on, under its own splash (under)
    if (why0) { F.splash.open(); status(why0); setInterval(function () { G.fn[F.FN.now] = performance.now(); F.perf.show(G.P, G, G.fn); }, 250); return; } // build 232: the options' Graphics tab still says what the page has
    watchLoss(G.gpu.dev);
    if (hand) { scaleApply(); G.back = F.place.onRoad(G.Wn, hand.s); valleyStarts(); F.paper.clearing(G, G.back.s); }
    let grew = false; { const how = F.device.wants(G, dart); if (how) { if (how === 'show') F.splash.open(); /* (the self test shows its own pictures) */ resize(); scaleApply(); capsSync(); /* the world at the options' scale, as the first frame at home makes it */ try { grew = (await F.device.test(G, how)) && how === 'show'; } catch (e) { console.warn('the self test: ' + (e && e.message || e)); } } } // build 319: what this device carries, before the first flight (proc/device.js)
    const saved = hand ? undefined : F.snapshot.older(await F.store.get('flight')), why = saved ? F.snapshot.check(saved, G.E) : 'none';
    const kept = F.place.read(await F.store.get('place')); if (kept) SK.t = kept.sky; // the sky goes on from where it was, and with it the season
    const Y = F.render.SKY; if (qs.get('night') !== null) SK.t = Math.floor(SK.t / (Y.day + Y.night)) * (Y.day + Y.night) + 0.9 * Y.day; // build 283: the page's address with ?night opens a minute before the moon comes, to look at the night without 8 minutes of waiting
    if (saved && !why) { let k = restoreFrom(saved); const up = F.place.up(saved, G); if (up > 0) { F.snapshot.lift(saved, G.E, up); k = restoreFrom(saved); } F.crew.load(G.Crew, await F.store.get('crew')); if (G.K[0] !== 0) F.rig.take(await F.store.get('eye')); status('Resumed the saved flight at step ' + k + '. Touch to go on.');
      if (G.Wn.wood && G.K[0] !== 0 && !F.store.by('flight')) { const o = F.ring.at(G.ring, G.ring.newest), f = G.ring.f; G.Wn.wood.open = { x: f[o + 1], y: f[o + 2], r: f[o + 27] }; } if (G.Wn.wood && G.K[0] !== 0 && !(+F.store.by('flight').slice(1) >= F.rocks.SINCE)) { /* build 362: and one saved before the rocks were hard may lie where a rock stands. None stands there until it goes home */ const o = F.ring.at(G.ring, G.ring.newest), f = G.ring.f; F.rocks.clear({ x: f[o + 1], y: f[o + 2], r: f[o + 27] }); } } // build 256: this flight was saved before the trees came, so its plane may stand where a trunk would. No tree grows whose crown reaches over it (forestlab/woods.js's closed)
    if (hand) await handOver(hand); else if (F.paper) F.paper.clearing(G);
    if (!hand && kept && kept.at && G.K[0] === 0) { G.back = kept.at; valleyStarts(); }
    if (!hand && (!saved || why)) { G.C.paused = false; status(saved ? 'A saved flight did not fit (' + why + '), so a new flight starts.' : F.keeper.say(G.K, G.Wn, G.ring)); G.said = saved ? '' : F.keeper.say(G.K, G.Wn, G.ring); }
    if (grew && !hand && G.K[0] === 0 && !G.C.paused) { // build 319: the plane that grew on the road stands there in its first size, and the flight has begun: the first touch, and its steps up to the first answer, with no picture from home between
      await setOff(); }
    G.snapEvery = true; G.run = true; G.up = true; past('run');
    requestAnimationFrame(frame); if (G.first) { const run = G.first; G.first = null; F.splash.open(); run({}); return; }
    const at = qs.get('accept'); if (at !== null) F.accept.run(at === '' ? {} : { rows: at === 'all' ? at : at.split(',') }); // build 269: the accept test by the page's address, or some of its rows
  }
  function grab() { return new Promise(function (res) { G.grabWant = { res: res }; }); } // the next drawn frame, read back (tests only)
  if (G.test) window.__fbf = { G: G, grab: grab }; // the test hook, as build 94's #test
  return { G: G, boot: boot, GAME: GAME, internals: { G: G, GAME: GAME, sky: SK, birds: birdsWatch, world: BW, crowTap: crowTap, WHOLE: F.grow.WHOLE, plant: plant, began: began, warp: warp, flying: flying, setGrow: setGrow, regrow: regrow, submit: submit, idle: idle, fresh: fresh, summary0: summary0, restoreFrom: restoreFrom, snapNow: snapNow, readState: readState, recover: recover, status: status, save: save } };
})();
