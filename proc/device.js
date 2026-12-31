// The self test (build 319; spec 15.8). Tony, 2026-12-29, 16:22Z: "This sorta needs to solve these block sizes and stuff and optimize as it goes and on various devices.
// I was expecting a cool self test to find the device limits and change the max plane size and stuff per device, based on performance stuff." (And 2026-12-15: "the perf max calculated at boot".) His three calls, 16:49Z, each "A.": the flight must run at full speed, and a big crash may play slower.
// A weaker device gets more engines, at 30 pictures a second; and the player sees the plane grow on the road from one engine to the limit in about 5 s, and then go back to its first size.
// Build 410 (his call B, 2026-12-31): that show has a button in the options (again). Up to build 409 a new player saw it between the dart's tree and the first flight. A start measures quietly now, under its splash
// - The measure: an engine of its own beside the game's (particle/engine.js), with a plane of each rank that flies free, two steps a slot, as a calm flight does (proc/keeper.js's join). The GPU's own clock tells the ms of a slot. The page draws meanwhile, so the GPU has work enough to come up to
//   its full clock (a phone lowers it under a light load, and a slot at a low clock reads too dear). The pictures' ms are the game's own, with the painter at what a flight of that size would leave it (render/hook.js's room)
// - The solver: the exact solve of the blocks has one way from build 387 on (proc/blocks.js's packs), and the test only times it for the report. From build 319 to 386 its levels ran in dispatches of their own or in one workgroup, and each size kept the way that was the fastest on the device
// - The rule: a second of calm flight takes 60 slots and the pictures. The largest rank that fits at SLOW pictures a second, also with a device WARM times slower than now, is the most that the wing offers (proc/spider.js's may). A rank that does not fit at all of the screen's pictures draws at each second refresh (Q.least, proc/pacer.js)
// - As the flight goes (watch): when the GPU has no room for the steps of a calm flight for CALM s, first the pictures go to 30 a second, and if they are there already, the most is one engine less, and a larger plane gives an engine up at its next stop (proc/spider.js's plan). The test alone takes no engine off a plane that has it
// Every device uses the same physics: nothing here changes what a step does.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.device = (function () {
  'use strict';
  const T = FBF.TIME, L = FBF.LAYOUT, F = FBF, KEY = 'fbf.device', form = (r) => 2 * (r - 1); // form: the plane of r engines with its cabin (proc/grow.js's forms)
  // Claude's numbers. ROOM: the ms of a second that the GPU may work for the steps and the pictures (proc/pacer.js's cut). WARM: Tony's phone gets 1.35 to 1.4 times slower once it is warm (the logs of builds 246 and 247). A test may find it warm already, and more engines come first (his call 2A), so the rule asks for a part of that, and watch does the rest. PIP: the small viewport's share beside a picture
  const ROOM = 920, WARM = 1.2, SLOW = 30, PIP = 1.12, MORE = 1.05, CALM = 10, LOST = 0.05;
  const ROUNDS = 3, REPS = 4; // the solve is timed so often, REPS times in a row. The fastest of ROUNDS counts, since noise only adds
  const M = { t: null, forced: 0, cap: 99, slow: 99, at: 0, lost: 0, eng: 0, last: '', old: false }; // old (build 399): the table is of an older step of this device. t: the device's table (S: the ms of a slot by rank, D: of a picture, how: of the exact solve by the size's number). forced: ?self=N. cap, slow: what this visit's flights found: the most engines, and the rank from which on the pictures go to 30. at, lost, eng: watch's

  // ---- the rule
  const dOf = (t, r) => { let k = Math.min(r, t.D.length); while (k > 1 && !(t.D[k - 1] > 0)) k--; const d = t.D[k - 1]; return (d > 0 ? d : 5) * Math.pow(MORE, r - k); }; // the ms of a picture with a plane of rank r: its own, or a little more than that of the largest one that was drawn
  const load = (t, r, pics) => 0.5 * T.rate * t.S[r - 1] + pics * PIP * dOf(t, r); // the ms of the GPU in a second of calm flight
  const fits = (t, r, pics, warm) => load(t, r, pics) * (warm || 1) <= ROOM; // (a rank that was not timed is no number, and does not fit)
  function most(t) { let r = 1; while (r < t.S.length && fits(t, r + 1, SLOW, WARM)) r++; return r; }
  function beat(t, r, hz) { let N = 1; while (N < 6 && hz / N > SLOW + 1 && !fits(t, r, hz / N)) N++; return N; } // a picture at each N-th refresh of a screen of hz
  function holds() { return M.forced || (M.t ? Math.max(1, Math.min(most(M.t), M.cap)) : 0); } // the most engines that the wing offers here, or 0: no limit is known
  function least(r, hz) { const N = M.t && r > 0 && r <= M.t.S.length && M.t.S[r - 1] > 0 ? beat(M.t, r, hz) : 1; return r >= M.slow ? Math.max(N, Math.round(hz / SLOW)) : N; }

  // ---- what the device's store keeps
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* this page's life alone */ } };
  function key(G) { let h = 2166136261; const s = F.proof ? F.proof.text() : F.wgsl.frame; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16) + ' | ' + G.gpu.name; } // the step's code on this GPU
  const gpuOf = (k) => String(k).split(' | ')[1];
  function wants(G, hurry) { // at the page's start: 'quiet' when the step's code is new to this device, '' for none, or 'show' when the page's address asks with ?self. hurry (build 399): the dart has come to its tree, and the player waits for the plane there. Then the measure comes at a later start, under its splash, and until then the numbers of an older step of this device serve, or none
    const ask = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('self'); if (!G.gpu.ts || !(G.St.forms > 1)) return ''; // (with no clock on the GPU nothing can be timed: every size is offered, and the pacer does what it can)
    const o = read(KEY), k = key(G); if (o && o.S && o.S.length && gpuOf(o.key) === gpuOf(k)) { M.t = o; M.old = o.key !== k; rate(); } M.forced = ask > 0 ? Math.min(Math.round(ask), F.spider.ranks(G.St)) : 0;
    if (ask !== null) return 'show'; if (G.test || (o && o.key === k && (M.t || o.tries > 1))) return ''; return hurry ? '' : 'quiet'; // tries: a device that lost its GPU twice in the test is not asked again
  }

  function rate() { const t = M.t, r = holds(); if (F.opts.first) F.opts.first(r > 0 && t.S[r - 1] > 0 && beat(t, r, 60) > 1 ? 0 : 60); } // the options' start: a fixed 60 pictures a second (Tony's own), or Auto on a device that draws its largest plane at 30

  // ---- the measure
  async function open(G) { // an engine of its own, so nothing of the player's plane changes
    const dev = G.gpu.dev, U = GPUBufferUsage, E = await F.engine.create(G.gpu, G.St, F.world.numbers(G.St), G.Air), outs = [];
    for (let i = 0; i < 3; i++) outs.push({ buf: dev.createBuffer({ size: 256, usage: U.MAP_READ | U.COPY_DST }), busy: false });
    return { G: G, dev: dev, E: E, Sx: F.stands.make(G.St), qs: dev.createQuerySet({ type: 'timestamp', count: 2 + 2 * ROUNDS }), res: dev.createBuffer({ size: 256, usage: U.QUERY_RESOLVE | U.COPY_SRC }), outs: outs, s: 0, r: 1, at: 0, t0: 0, got: [], ms: 0, list: null, done: false, dead: false };
  }
  function shut(q) { q.dead = true; F.engine.destroy(q.E); q.qs.destroy(); q.res.destroy(); for (const o of q.outs) o.buf.destroy(); }
  function slot(q, set) { // the inputs of one more slot: the start of a glide high over the ground, or two steps of a calm flight as one slot
    const E = q.E, s = ++q.s, P = E.slotF[s % L.slots], W = E.slotU[s % L.slots], g = q.G.Wn.glide; P.fill(0); P[0] = (set ? 1 : 2) / T.rate; P[1] = 1; P[6] = -F.PHYS.g;
    if (set) { for (let c = 0; c < 3; c++) { P[8 + c] = g.v[c]; P[24 + c] = g.c[c]; } for (let c = 0; c < 4; c++) P[20 + c] = g.q[c]; P[11] = 4; F.stands.design(q.Sx); } else { P[41] = -1; P[71] = 1; }
    P[127] = F.stands.word(q.Sx, s, P); W[12] = E.n; W[13] = E.m; W[14] = s; W[15] = s % L.sumSlots;
  }
  const pass = (q, i) => ({ both: { timestampWrites: { querySet: q.qs, beginningOfPassWriteIndex: 2 * i, endOfPassWriteIndex: 2 * i + 1 } } });
  function take(q, enc, first, n, then) { // the times of the passes first to first + n - 1 come back, ms each
    const o = q.outs.find((b) => !b.busy); enc.resolveQuerySet(q.qs, 2 * first, 2 * n, q.res, 0); enc.copyBufferToBuffer(q.res, 0, o.buf, 0, 16 * n); q.dev.queue.submit([enc.finish()]); o.busy = true;
    o.buf.mapAsync(GPUMapMode.READ).then(function () { if (q.dead) return; const v = new BigUint64Array(o.buf.getMappedRange(0, 16 * n)), ms = []; for (let i = 0; i < n; i++) ms.push(Number(v[2 * i + 1] - v[2 * i]) / 1e6); o.buf.unmap(); o.busy = false; then(ms); }, function () { o.busy = false; });
  }
  function start(q) { // the plane of rank q.r stands in the engine and flies: its start, and two slots before the clock counts (the first one of a size works on the whole frame: recordSteps)
    F.engine.setHome(q.E, q.img); F.stands.setHome(q.Sx, q.img); const a = q.s + 1; slot(q, true); slot(q, false); slot(q, false); F.engine.writeInputs(q.E, a, 3); const enc = q.dev.createCommandEncoder(); F.engine.recordSteps(q.E, enc, a, 3, null); q.dev.queue.submit([enc.finish()]);
  }
  const middle = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * (q === undefined ? 0.5 : q))]; // the middle one, or the one at the share q
  function plane(G, r) { const St = G.St; if (r === 1) return G.Gr.img; const im = F.grown.image(St, F.grown.whole(St, form(r)), form(r)); im.La = F.air.still(G.Air, St, im); return im; } // the plane of rank r. It falls, since its air gives no force, and the GPU works as long as for one that flies
  function run(g, ms) { const t = performance.now(); do { const o = g.next(); if (o.done) return o; } while (performance.now() - t < ms); return null; } // a job goes on for so many ms of the page's thread
  function measure(q, t, now, room, ramp) { // one refresh of the measure: the next work for the GPU, about room ms of it. ramp: how long the clock of the GPU gets to come up (ms)
    const G = q.G, n = F.spider.ranks(G.St); if (q.done) return;
    if (q.at === 0) { q.img = plane(G, q.r); start(q); q.t0 = now; q.got = []; q.at = 1; return; }
    if (!q.outs.some((o) => !o.busy)) return;
    if (q.at === 1) { const old = now - q.t0; if (q.got.length >= 6 || (old > 2500 && q.got.length > 1) || (old > 9000 && q.got.length)) { t.S[q.r - 1] = middle(q.got, 0.25); /* the lower quarter: a clock that still comes up reads too slow, never too fast */ q.ms = t.S[q.r - 1];
        const l = q.E.by[q.Sx.size].list, z = l.findIndex((d) => d.k === 'blkZ'); q.list = l.slice(0, z).filter((d) => d.fam === 'solve'); q.i = 0; q.at = 2; return; } // (the solve of a step's first round)
      const k = Math.max(1, Math.min(8, q.ms > 0 ? Math.floor(room / q.ms) : 1)), a = q.s + 1, r = q.r, enc = q.dev.createCommandEncoder(); for (let i = 0; i < k; i++) slot(q, false); F.engine.writeInputs(q.E, a, k); F.engine.recordSteps(q.E, enc, a, k, pass(q, 0));
      take(q, enc, 0, 1, (ms) => { if (r !== q.r || q.at !== 1) return; q.ms = ms[0] / k; if (performance.now() - q.t0 > ramp) q.got.push(ms[0] / k); }); return; }
    if (q.at === 2) { const enc = q.dev.createCommandEncoder(), to = Math.min(ROUNDS, q.i + Math.max(1, Math.floor(room / (0.35 * q.ms * REPS)))), r = q.r; for (; q.i < to; q.i++) F.engine.recordList(q.E, enc, q.s, q.list, REPS, false, pass(q, 1 + q.i));
      if (q.i < ROUNDS) { q.dev.queue.submit([enc.finish()]); return; } q.at = 3;
      take(q, enc, 1, ROUNDS, (ms) => { if (r !== q.r) return; t.how[q.Sx.size] = Math.min.apply(null, ms) / REPS;
        if (q.r >= n || (!M.forced && !fits(t, q.r, SLOW, WARM))) q.done = true; else { q.r++; q.at = 0; } }); } // (what does not fit ends it: a larger one does not fit either)
  }

  // ---- the show: the plane grows on the road, a few pictures from one size to the next
  const OPEN = 700, LEAD = 200, STEP = 130, PARTS = 4, HOLD = 1300, BACK = 50, SWING = 0.7; // ms: the first size stands, the view opens before the wing does, from one picture of the growth to the next (PARTS for each engine), the largest size stands, and from picture to picture on the way back. SWING: the share of the view's way behind the plane that it takes while the largest size stands. Claude's numbers, for Tony's "about 5 seconds"
  const stands = (St, im) => Uint8Array.from(im.mrk, (m, p) => (p < St.nS ? ((m & 96) === 0 ? 1 : 0) : m !== 255 ? 1 : 0)); // the parts of an image
  function* pictures(G, X) { // the planes between two sizes, each with the brush's table for it, in the order in which the spider builds: the wing outward, each engine with its hull, the cabin last. A part that the larger plane does not have leaves halfway
    const St = G.St, rk = G.Gr.rk, n = F.spider.ranks(St), m = St.nS + St.nQ; let A = stands(St, G.Gr.img);
    function* one(has, r, im) { const o = im || F.grown.image(St, null, 0, has, null); if (!o.La) o.La = G.Gr.img.La; yield; const g = F.brush.planned(St, o.mrk); let q; do { q = g.next(); yield; } while (!q.done); X.list.push({ r: r, im: o, table: q.value }); } // (no air acts in the show, so each takes the start's)
    yield* one(null, 1, G.Gr.img);
    for (let r = 2; r <= n; r++) { const f = form(r), B = Uint8Array.from({ length: m }, (_, p) => (St.fmP[p] >> f) & 1), turn = rk.even[F.grow.engines(f) % 2 ? 0 : 1].turn, come = []; for (let p = 0; p < m; p++) if (B[p] && !A[p]) come.push(p); come.sort((a, b) => turn[a] - turn[b] || a - b);
      for (let g = 1; g <= PARTS; g++) { const has = new Uint8Array(m); for (let p = 0; p < m; p++) has[p] = A[p] && (B[p] || 2 * g <= PARTS) ? 1 : 0; for (let i = 0; i < Math.round(come.length * g / PARTS); i++) has[come[i]] = 1; yield* one(has, r, null); } A = B; }
  }
  function put(X, i) { // the picture i of the list: the plane of that image on the road, in one step (as proc/slide.js's flip), so the view goes on with no cut
    const G = X.G, g = X.g, o = X.list[i], first = X.i < 0; o.im.gen = 1000 * ++X.n; // (another number of its pieces than before: the view and the reads see that the plane changed)
    G.onStep = (s) => { const P = G.E.slotF[s % L.slots]; for (let c = 0; c < 3; c++) { P[4 + c] = 0; P[8 + c] = 0; P[24 + c] = g.c[c]; } for (let c = 0; c < 4; c++) P[20 + c] = g.q[c]; for (const c of [1, 2, 3, 7, 27, 70, 71]) P[c] = 0; P[11] = first ? 4 : 5; F.engine.setHome(G.E, o.im); F.stands.setHome(G.Sx, o.im); if (!first) F.stands.turn(G.Sx, o.im, s); const B = F.hook.brush(); if (B) F.brush.swap(B.X, o.im.mrk, o.table); };
    const k = G.C.k; X.draw(1); G.onStep = null; if (G.C.k === k) return false; X.i = i; return true; // (no step went: an answer is on its way)
  }
  function zoom(X, a, b, now, ms) { X.v = { a: a, b: b, t: now, ms: ms }; } // the frame goes from rank a's to rank b's in ms
  const soft = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), standsIn = (X, r) => { if (!X.sx[r]) { const Sx = X.sx[r] = F.stands.make(X.G.St); F.stands.setHome(Sx, X.list[(r - 1) * PARTS].im); F.stands.design(Sx); } return X.sx[r]; };
  function see(X, now) { // the view: it opens ahead of the wing, looks past the plane at the farm, and swings behind the plane at the end, where the game's own view begins (proc/nav.js)
    const G = X.G, asp = G.canvas.width / G.canvas.height, v = X.v || { a: 1, b: 1, t: 0, ms: 1 }, back = X.home && X.i0 > 0 ? Math.min((now - v.t) / v.ms, 1 - (X.i - 2) / X.i0) : -1, w = soft(X.home ? back : (now - v.t) / v.ms); // (on the way back it goes no farther than the pictures are)
    const p = soft(!X.end ? 0 : X.home ? X.base + (1 - X.base) * Math.max(0, Math.min(1, back)) : X.base * Math.min(1, (now - X.t1) / X.hold)), turn = (1 - p) * X.turn, c = standsIn(X, 1).c, A = F.nav.need(asp, standsIn(X, v.a), turn, c), B = v.b === v.a ? A : F.nav.need(asp, standsIn(X, v.b), turn, c);
    F.nav.lead([...A.map((v, i) => v + w * (B[i] - v)), X.nose + turn]);
  }
  function words(X, r, end) { // how many engines, in the page's letters
    if (!X.el) { const e = X.el = document.createElement('div'); e.id = 'grow'; e.innerHTML = '<b></b><span></span>'; document.getElementById('ui').appendChild(e); } const n = F.spider.ranks(X.G.St), w = kind(); X.el.firstChild.textContent = r + (r === 1 ? ' engine' : ' engines'); X.el.lastChild.textContent = !end ? 'How large can it grow on this ' + w + '?' : r < n ? 'That is the most for this ' + w + '.' : 'This ' + w + ' carries the largest plane.';
  }
  const kind = () => (typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'computer');
  function play(X, t, now) { // one refresh of the show. True once it is over
    const G = X.G, d = G.Q.drawMs; if (G.inFlight >= T.inFlight) return false; if (X.list.length) see(X, now);
    if (X.i < 0) { if (X.list.length && put(X, 0)) { X.t = now + OPEN; words(X, 1, false); } return false; }
    if (X.end) { // the largest size stands, and then back through every second picture
      if (now >= X.t && X.i > 0) { if (!X.home) { X.home = true; X.i0 = X.i; zoom(X, X.at, 1, now, BACK * X.i / 2); } if (put(X, Math.max(0, X.i - 2))) X.t = now + BACK; return false; } X.draw(0); return X.i === 0 && now >= X.t; }
    const r = X.at, n = F.spider.ranks(G.St), whole = X.i === (r - 1) * PARTS, S = t.S[r]; if (whole && d > 0) t.D[r - 1] = d; // (the game's own pictures: proc/pacer.js's mean)
    if (now < X.t && !X.skip) { X.draw(0); return false; }
    if (whole && !X.go) { // the next size, if the device carries it
      const may = !X.skip && r < n && (M.forced ? r < M.forced : S > 0 && fits(t, r + 1, SLOW, WARM)), told = X.skip || r >= n || (M.forced ? r >= M.forced : S > 0 || X.done());
      if (may && X.list.length > r * PARTS) { X.go = true; zoom(X, r, r + 1, now, LEAD + PARTS * STEP); X.t = now + LEAD; } else if (told && !may) { X.end = true; X.hold = X.skip ? (X.i > 0 ? 1 : 300) : HOLD; X.base = X.i === 0 ? 1 : X.skip ? 0 : SWING; X.t1 = now; X.t = now + X.hold; if (X.skip) X.el.hidden = true; else words(X, r, true); }
      X.draw(0); return false; }
    if (put(X, X.i + 1)) { X.t = now + STEP; if (X.i === r * PARTS) { X.at = r + 1; X.go = false; words(X, X.at, false); } } return false;
  }
  function stage(G) { // the start on the road with the page's own pictures, while the game waits: a plane that stopped there (the keeper's phase 2), so the view follows it and no logic of a flight runs
    const fn = G.fn, g = G.Gr.fly.glide, X = { G: G, g: g, list: [], i: -1, n: 0, at: 1, t: 0, go: false, end: false, home: false, skip: false, el: null, v: null, sx: [], i0: 0, t1: 0, hold: 1, base: 0, nose: 0, turn: 0, done: () => false }, at = [0, 0, 0], q = g.q;
    X.nose = Math.atan2(1 - 2 * (q[0] * q[0] + q[2] * q[2]), 2 * (q[0] * q[1] - q[3] * q[2])); X.turn = Math.atan2(Math.sin(F.nav.HOME - X.nose), Math.cos(F.nav.HOME - X.nose)); X.job = pictures(G, X); X.draw = (k) => { fn[F.FN.now] = performance.now(); F.main.internals.submit(false, k, true); }; G.show = X; G.I.live = false; F.inputs.clear(G.I); G.C.paused = false; G.K[0] = 2; G.K[1] = 3;
    F.world.patchFor(G.Wn, g.c[0], g.c[1], 1, at, g.c[2]); F.inputs.insert(G.I, G.C.k + 1, 11, at[0], at[1], at[2]); return X; // the road's own ground, as home lays it under the start (proc/main.js's patchFollow)
  }

  async function test(G, how) { // 'show' or 'quiet', before the first flight (proc/main.js's boot). The table goes into the device's store
    const I = F.main.internals, t = { key: key(G), S: [], D: M.t ? M.t.D : [], how: {}, at: Date.now() }, old = read(KEY) || {}, fn = G.fn, FN = F.FN; keep(KEY, { key: t.key, tries: (old.key === t.key ? old.tries || 0 : 0) + 1 }); if (!t.D.length && old.D) t.D = old.D;
    const q = await open(G), X = how === 'show' ? stage(G) : null, t0 = performance.now(); const ui = document.getElementById('ui'); if (X) { t.D = []; X.done = () => q.done; I.status(''); ui.classList.add('grows'); } // (build 410: the page's controls hide while the show runs)
    try { G.Q.fixed = 0; for (let away = false; ;) { const ts = await new Promise((r) => requestAnimationFrame(r)), now = performance.now(); if (G.lostCount > 0 && G.gpu.dev !== q.dev) throw new Error('the GPU reset'); if (document.hidden) { away = true; continue; }
        if (away) { away = false; if (q.at === 1) { q.t0 = now; q.got = []; } } if (now - t0 > 60000) throw new Error('it took too long'); // a page that was hidden: the clock of the GPU fell meanwhile
        fn[FN.ts] = ts; if (X) F.pacer.tick(G.Q, fn); const S = t.S[(X ? X.at : 1) - 1] || q.ms; fn[FN.pace] = T.rate; G.Q.N = 1; G.Q.slotMs = 0.5 * (S || 0); // the painter gets what a flight at this size leaves it
        measure(q, t, now, X ? Math.max(3, 14 - G.Q.drawMs) : 14, q.r === 1 ? 350 : 100);
        if (X) { if (X.job && run(X.job, 5)) X.job = null; if (play(X, t, now) && (q.done || X.skip)) break; } else if (q.done) break; }
      if (!q.done) { keep(KEY, M.t && !M.old && M.t.key === t.key ? M.t : { key: t.key, tries: 0 }); return true; } // a tap ended the show: the table that was there stays, or the next page start measures quietly
      M.t = t; M.old = false; if (!M.forced) keep(KEY, t); rate();
    } finally { shut(q); G.onStep = null; if (X) { G.show = null; F.nav.lead(null); if (X.el) X.el.remove(); ui.classList.remove('grows'); await I.idle(); G.I.live = true; F.inputs.clear(G.I); await I.regrow(true); const B = F.hook.brush(); if (B && X.list.length) F.brush.swap(B.X, X.list[0].im.mrk, X.list[0].table); } Object.assign(G.Q, F.pacer.make(), { fixed: F.opts.O.fps, timed: !!G.gpu.ts }); }
    return true;
  }

  async function again() { // build 410 (Tony's B, 2026-12-31): the show by its button in the options. The player's flight stands aside meanwhile, as for a test (test/arena.js), and then it waits at the same step for a touch. The measure runs with it, so a phone that was warm the last time gets new numbers
    const I = F.main.internals, G = I.G; if (!G.up || !G.run || G.testing || G.arena || G.show || !G.gpu.ts || !(G.St.forms > 1)) return false;
    const every = G.snapEvery, crew = F.crew.save(G.Crew); let back = null; G.run = false; G.arena = 1; // (arena: no bird comes, and nothing is saved)
    try { await I.idle(); back = (await I.snapNow()).buf.slice(0); if (F.store.ready()) await F.store.put('flight', back, true); G.snapEvery = false; await I.regrow(true); await test(G, 'show'); }
    catch (e) { console.warn('the show of the self test: ' + (e && e.message || e)); }
    finally { if (back) { I.restoreFrom(back); F.crew.load(G.Crew, crew); I.status('Touch to go on.'); } G.snapEvery = every; G.arena = 0; G.run = true; }
    return true;
  }

  // ---- as the flight goes
  function watch(G, flying) { // each refresh: does the GPU keep up with a calm flight? And the pictures' rate for the plane that flies
    const Q = G.Q, pk = G.Wn && G.Wn.pk, r = pk ? pk.eng : 0; if (!G.grow || G.testing || G.arena) { Q.least = 1; M.at = 0; return; } const hz = 1000 / Q.period; Q.least = Math.min(Q.Nmax, least(r, hz));
    if (!flying || G.C.paused || !Q.timed) { M.at = 0; return; } if (r !== M.eng) { M.eng = r; M.at = 0; M.lost = 0; }
    const w = G.E.slotF[G.C.k % L.slots][71]; if (!(w === 1) || G.C.d > 0.02) return; // (1: the newest step flew free)
    M.at += Q.sdt; M.lost += Q.sdt * (1 - Q.load); if (M.at < CALM) return; const lost = M.lost / M.at; M.at = 0; M.lost = 0; if (!(lost > LOST)) return;
    const slow = Math.round(hz / SLOW); if (!Q.fixed && Q.N < Math.min(slow, Q.Nmax)) { M.slow = Math.min(M.slow, r); M.last = 'pictures at ' + SLOW + ' a second from ' + r + ' engines on'; return; }
    if (T.rate * F.pacer.priceOf(Q, F.pacer.PAIR) + SLOW * PIP * Q.drawMs <= ROOM) return; // (at a fixed 60 pictures a second the player chose them. Build 338: at the price of a step of a calm flight, as in the self test. Up to build 337 it was the price of the newest steps of any kind. So a flight with two hits in trees left Tony's phone with "at the most 1 engines", 2026-12-29, where its calm steps leave room for five)
    M.cap = Math.max(1, r - 1); M.last = 'at the most ' + M.cap + ' engines, since the GPU kept up with ' + (100 * (1 - lost)).toFixed(0) + '% of ' + r;
  }
  function line(hz) { // for the accept test's report
    const t = M.t; if (!t) return 'the self test: not run' + (M.last ? ' | ' + M.last : ''); const two = (a) => a.map((v) => (v > 0 ? v.toFixed(2) : '?')).join(' '); return 'the self test' + (M.old ? ' (of an older step)' : '') + ': at the most ' + holds() + ' engines | ms of the GPU by engines: two steps of a calm flight ' + two(t.S) + ', a picture ' + two(t.D) + ' | a second of flight at ' + SLOW + ' and at ' + Math.round(hz) + ' pictures: ' + t.S.map((_, i) => load(t, i + 1, SLOW).toFixed(0) + ' and ' + load(t, i + 1, hz).toFixed(0)).join(', ') + ' of ' + ROOM + ' ms | the exact solve of the blocks (ms), by the plane\'s size: ' + Object.keys(t.how || {}).map((c) => c + ': ' + (+t.how[c]).toFixed(3)).join(', ') + (M.last ? ' | in flight: ' + M.last : '');
  }
  return { M: M, load: load, fits: fits, most: most, beat: beat, least: least, holds: holds, wants: wants, test: test, again: again, watch: watch, line: line, kind: kind, pictures: pictures, stands: stands, form: form, WARM: WARM, ROOM: ROOM, SLOW: SLOW, PARTS: PARTS };
})();
