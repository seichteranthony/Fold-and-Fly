// The brush lab's run: it moves through a take, draws each frame plain (the game's own renderer) or in brush, and times both on the GPU. It touches no page, so the node check runs the same code as the phone.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lab = (function () {
  'use strict';
  const SLOW = 0.13, AFTER = 0.30, REST = 1.6; // SLOW: the game's own slow motion at a hit (Tony's 13%). AFTER: s of game time that it holds after the hit. REST: s that the wreck lies before the crash starts again
  const HI = { s0: 5120, s1: 6900, v: 8, low: 0.30, over: 1.02, rise: 300, weave: 14, look: 300, lag: 5, sky: 549.5 }; // the high flight: from station s0 to s1 (m along the valley), its speed (m/s), its height at the start and at the end of the climb (shares of the valley's depth there), how long the climb is (m), how far it swings from side to side (m), how far down the valley the view looks (m), how long after the view the sun turns (s), the sky's time (s): the sun 3 degrees up, just before it sets
  function path(Z, s, o) { // the high flight's place at station s, between the valley's slices
    const V = FBF.world.valleyOf(Z.W.Wd || Z.W), DS = FBF.valley.DS, at = (q) => { const A = FBF.valley.axis(V, q), u = HI.weave * Math.sin((q - HI.s0) / 190); return [A.x - u * Math.cos(A.th), A.y + u * Math.sin(A.th), A.z, A.D]; }, i = Math.floor(s / DS) * DS, f = (s - i) / DS, a = at(i), b = at(i + DS), t = Math.max(0, Math.min(1, (s - HI.s0) / HI.rise)); for (let k = 0; k < 3; k++) o[k] = a[k] + (b[k] - a[k]) * f; o[2] += (a[3] + (b[3] - a[3]) * f) * (HI.low + (HI.over - HI.low) * t * t * (3 - 2 * t)); return o;
  }
  async function make(gpu, takes) {
    takes = [Object.assign({}, takes[0], { kind: 'high', name: 'high' })].concat(takes);
    const F = FBF, St = F.frame.make(F.grow.plane('matchstick plane')), W = F.tape.world(St), E = F.tape.stage(gpu, St, W), Z = { gpu: gpu, St: St, W: W, E: E, takes: takes, T: null, t: 0, s: 1, speed: 1, rest: 0, brush: true, fn: new Float64Array(F.FN.n), C: F.view.make(), pause: false, dtg: 0, view: null };
    F.tape.show(E, takes[1], 0); F.tape.lay(W, E.mid[0], E.mid[1]); Z.R = F.render.create(gpu, E); await F.render.ready(Z.R); F.render.world(Z.R); Z.R.valley = true; Z.X = await F.brush.create(Z.R, takes[0].brk); Z.L = await F.land.create(gpu.dev, F.world.valleyOf(W.Wd || W)); await F.land.attach(Z.X, Z.L); pick(Z, 0);
    if (gpu.ts) { Z.q = gpu.dev.createQuerySet({ type: 'timestamp', count: 2 }); Z.qr = gpu.dev.createBuffer({ size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }); Z.free = []; for (let i = 0; i < 4; i++) Z.free.push(gpu.dev.createBuffer({ size: 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST })); }
    Z.gms = { plain: NaN, brush: NaN }; return Z;
  }
  function pick(Z, i) { // a take from its start
    const T = Z.takes[i]; Z.T = T; if (T.kind === 'high') T.secs = (HI.s1 - HI.s0) / HI.v; Z.R.valley = T.kind !== 'high'; Z.X.hi = null; Z.hs = NaN; Z.i = i; Z.t = 0; Z.rest = 0; Z.s = 1; Z.X.jump = 1; Z.C.th = NaN; if (Z.form !== T.form) { FBF.brush.shape(Z.X, T.brk); Z.form = T.form; }
  }
  function tick(Z, dt) { // dt s of real time go by
    const T = Z.T, crash = T.kind === 'crash'; let goal = 1; if (crash && Z.t > T.hit - 0.03 && Z.t < T.hit + AFTER) goal = SLOW; Z.s += (goal - Z.s) * (1 - Math.exp(-(goal < Z.s ? 40 : 3) * dt)); const g = Z.pause ? 0 : dt * Z.s * Z.speed; Z.dtg = g; Z.t += g; Z.X.spin = crash ? Math.max(0, Math.min(1, 1 - (Z.t - T.hit) / 0.04)) : 1;
    if (Z.t >= T.secs) { if (crash && Z.rest < REST) { Z.t = T.secs; Z.dtg = 0; if (!Z.pause) Z.rest += dt; } else { const r = crash ? 0 : Z.t - T.secs; pick(Z, Z.i); Z.t = r; } }
  }
  function ready(Z, w, h, dt) { // the moment's buffers, camera and light
    const F = FBF, E = Z.E, fn = Z.fn, FN = F.FN, C = Z.C; const high = Z.T.kind === 'high'; if (high) { Z.R.valley = !Z.brush; const s = HI.s0 + HI.v * Z.t, a = path(Z, s - 6, [0, 0, 0]), b = path(Z, s + 6, [0, 0, 0]), look = (q) => { const c = path(Z, q, [0, 0, 0]), f = path(Z, q + HI.look, [0, 0, 0]); return Math.atan2(f[0] - c[0], f[1] - c[1]); }, c = path(Z, s, [0, 0, 0]); Z.T.look = look(s); Z.T.sun = look(s - HI.lag * HI.v); fn[FN.alpha] = F.tape.carry(E, Z.T, Z.t, c, Math.atan2(b[0] - a[0], b[1] - a[1]), HI.v, Math.atan2(b[2] - a[2], 12)); F.land.update(Z.L, s, !(Math.abs(s - Z.hs) < 40)); Z.hs = s; } else fn[FN.alpha] = F.tape.show(E, Z.T, Z.t); if (!high && F.tape.lay(Z.W, E.mid[0], E.mid[1])) F.render.ground(Z.R); F.render.resize(Z.R, w, h); F.view.frame(C, Z.St, Z.T, E, w / h, dt, Z.W);
    for (let i = 0; i < 4; i++) { fn[FN.flap + i] = E.flap[i]; } fn[FN.split] = E.flap[4]; fn[FN.eye] = C.eye[0]; fn[FN.eye + 1] = C.eye[1]; fn[FN.eye + 2] = C.eye[2]; fn[FN.eye + 3] = C.eye[6]; F.render.shade(Z.R, true, E.mid, 1.2, high ? HI.sky : F.render.SKY0, Math.PI / 2 - C.th, dt);
    if (high) { const S = Z.R.shade, l = S.light, c = Math.sqrt(1 - l[2] * l[2]); Z.X.hi = { s: Z.hs, eye: C.eye, view: C.view, fov: C.eye[6], asp: w / h, sun: [c * Math.sin(Z.T.sun), c * Math.cos(Z.T.sun), l[2]], moon: l[3] > 1 }; }
  }
  function pass(Z, enc, brush, first, last, dtg) { // one picture. first, last: it starts and ends the timed stretch
    const q = Z.q, a = q && first ? { querySet: q, beginningOfPassWriteIndex: 0 } : undefined, b = q && last ? { querySet: q, endOfPassWriteIndex: 1 } : undefined, F = FBF;
    if (brush) F.brush.draw(Z.X, enc, Z.C.vp, Z.fn, { t: Z.t, dt: dtg, tc: a, tr: b }); else F.render.draw(Z.R, enc, Z.C.vp, Z.fn, a || b ? Object.assign({}, a, b) : undefined);
  }
  async function read(Z, B) { await B.mapAsync(GPUMapMode.READ); const v = new BigUint64Array(B.getMappedRange()), ms = Number(v[1] - v[0]) / 1e6; B.unmap(); Z.free.push(B); return ms; }
  function frame(Z, w, h, dt) { // one frame on the screen, and its GPU time into Z.gms once it is known
    tick(Z, dt); ready(Z, w, h, dt); const dev = Z.gpu.dev, enc = dev.createCommandEncoder(), B = Z.q ? Z.free.pop() : null, k = Z.brush ? 'brush' : 'plain'; pass(Z, enc, Z.brush, true, true, Z.dtg); if (B) { enc.resolveQuerySet(Z.q, 0, 2, Z.qr, 0); enc.copyBufferToBuffer(Z.qr, 0, B, 0, 16); } dev.queue.submit([enc.finish()]);
    if (B) read(Z, B).then((ms) => { if (ms > 0 && ms < 200) Z.gms[k] = Z.gms[k] === Z.gms[k] ? Z.gms[k] + 0.06 * (ms - Z.gms[k]) : ms; }).catch(() => {});
  }
  const PLAIN = ['The game today', false, null], SETS = [PLAIN, ['The brush, all of it', true, {}], ['  without its strokes', true, { strokes: false }], ['  without its paper', true, { paper: false }], ['  without its land', true, { land: false }], ['  without its props', true, { props: false }]];
  const HIGH = [PLAIN, ['The painting, all of it', true, {}], ['  without its land', true, { land: false }], ['  without its lines', true, { lines: false }], ['  without its sky', true, { sky: false }], ['  without its plane', true, { strokes: false, paper: false, props: false }]];
  async function measure(Z, w, h, note, wait) { // each way of drawing in turn: many pictures in one go into a hidden picture, so the GPU runs at its full clock and its coarse timer does no harm. It returns rows of [name, ms a picture, the middle of the runs]
    const dev = Z.gpu.dev, ctx = Z.gpu.ctx, tex = dev.createTexture({ size: [w, h], format: Z.gpu.fmt, usage: GPUTextureUsage.RENDER_ATTACHMENT }), N = 8, RUNS = 24, out = [], on = Object.assign({}, Z.X.on), old = [Z.i, Z.t]; if (!Z.q) return null; Z.gpu.ctx = Z.R.ctx = { getCurrentTexture: () => tex };
    try { for (const [ti, t, sets] of [[0, 12, HIGH], [1, 3, SETS], [2, Math.min(Z.takes[2].hit + 0.35, Z.takes[2].secs), SETS]]) { pick(Z, ti); Z.t = t; for (let i = 0; i < 45; i++) ready(Z, w, h, 0.05); // the tiles round the eye arrive two a frame
      const rows = []; for (const [name, brush, off] of sets) { Object.assign(Z.X.on, { strokes: true, paper: true, land: true, props: true, sky: true, lines: true }, off || {}); if (ti === 0) Z.R.valley = !brush; const v = []; for (let r = 0; r < RUNS; r++) { const enc = dev.createCommandEncoder(), B = Z.free.pop() || dev.createBuffer({ size: 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); for (let i = 0; i < N; i++) pass(Z, enc, brush, i === 0, i === N - 1, 1 / 480); enc.resolveQuerySet(Z.q, 0, 2, Z.qr, 0); enc.copyBufferToBuffer(Z.qr, 0, B, 0, 16); dev.queue.submit([enc.finish()]); const ms = await read(Z, B); if (r >= 6 && ms > 0) v.push(ms / N); if (wait) await wait(); }
        v.sort((a, b) => a - b); rows.push([name, v.length ? v[v.length >> 1] : NaN]); if (note) note(Z.T.kind, name); } out.push([Z.T.kind, rows]); } } finally { Object.assign(Z.X.on, on); Z.gpu.ctx = Z.R.ctx = ctx; tex.destroy(); pick(Z, old[0]); Z.t = old[1]; }
    return out;
  }
  function report(Z, m, w, h) { const L = ['FBF brush lab ' + FBF.BRUSHLAB + ' · recorded on ' + Z.takes[0].build + ' · ' + w + ' x ' + h + ' · ' + Z.gpu.name]; if (!m) L.push('This browser gives no GPU time.'); else for (const [k, r] of m) { L.push({ high: 'High over the valley', fly: 'In flight', crash: 'After the crash' }[k] + ', GPU ms a picture'); for (const [n, v] of r) L.push(n + ': ' + v.toFixed(2)); } return L.join('\n'); }
  return { HI: HI, make: make, pick: pick, tick: tick, frame: frame, measure: measure, report: report };
})();
