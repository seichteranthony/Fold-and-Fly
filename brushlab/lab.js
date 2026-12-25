// The brush lab's run: it moves through a take, draws each frame plain (the game's own renderer) or in brush, and times both on the GPU. It touches no page, so the node check runs the same code as the phone.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lab = (function () {
  'use strict';
  const SLOW = 0.13, AFTER = 0.30, REST = 1.6; // SLOW: the game's own slow motion at a hit (Tony's 13%). AFTER: s of game time that it holds after the hit. REST: s that the wreck lies before the crash starts again
  async function make(gpu, takes) {
    const F = FBF, St = F.frame.make(F.grow.plane('matchstick plane')), W = F.tape.world(St), E = F.tape.stage(gpu, St, W), Z = { gpu: gpu, St: St, W: W, E: E, takes: takes, T: null, t: 0, s: 1, speed: 1, rest: 0, brush: true, fn: new Float64Array(F.FN.n), C: F.view.make(), pause: false, dtg: 0, view: null };
    F.tape.show(E, takes[0], 0); F.tape.lay(W, E.mid[0], E.mid[1]); Z.R = F.render.create(gpu, E); await F.render.ready(Z.R); F.render.world(Z.R); Z.R.valley = true; Z.X = await F.brush.create(Z.R, takes[0].brk); pick(Z, 0);
    if (gpu.ts) { Z.q = gpu.dev.createQuerySet({ type: 'timestamp', count: 2 }); Z.qr = gpu.dev.createBuffer({ size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }); Z.free = []; for (let i = 0; i < 4; i++) Z.free.push(gpu.dev.createBuffer({ size: 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST })); }
    Z.gms = { plain: NaN, brush: NaN }; return Z;
  }
  function pick(Z, i) { // a take from its start
    const T = Z.takes[i]; Z.T = T; Z.i = i; Z.t = 0; Z.rest = 0; Z.s = 1; Z.X.jump = 1; Z.C.th = NaN; if (Z.form !== T.form) { FBF.brush.shape(Z.X, T.brk); Z.form = T.form; }
  }
  function tick(Z, dt) { // dt s of real time go by
    const T = Z.T, crash = T.kind === 'crash'; let goal = 1; if (crash && Z.t > T.hit - 0.03 && Z.t < T.hit + AFTER) goal = SLOW; Z.s += (goal - Z.s) * (1 - Math.exp(-(goal < Z.s ? 40 : 3) * dt)); const g = Z.pause ? 0 : dt * Z.s * Z.speed; Z.dtg = g; Z.t += g; Z.X.spin = crash ? Math.max(0, Math.min(1, 1 - (Z.t - T.hit) / 0.04)) : 1;
    if (Z.t >= T.secs) { if (crash && Z.rest < REST) { Z.t = T.secs; Z.dtg = 0; if (!Z.pause) Z.rest += dt; } else { const r = crash ? 0 : Z.t - T.secs; pick(Z, Z.i); Z.t = r; } }
  }
  function ready(Z, w, h, dt) { // the moment's buffers, camera and light
    const F = FBF, E = Z.E, fn = Z.fn, FN = F.FN, C = Z.C; fn[FN.alpha] = F.tape.show(E, Z.T, Z.t); if (F.tape.lay(Z.W, E.mid[0], E.mid[1])) F.render.ground(Z.R); F.render.resize(Z.R, w, h); F.view.frame(C, Z.St, Z.T, E, w / h, dt, Z.W);
    for (let i = 0; i < 4; i++) { fn[FN.flap + i] = E.flap[i]; } fn[FN.split] = E.flap[4]; fn[FN.eye] = C.eye[0]; fn[FN.eye + 1] = C.eye[1]; fn[FN.eye + 2] = C.eye[2]; fn[FN.eye + 3] = C.eye[6]; F.render.shade(Z.R, true, E.mid, 1.2, F.render.SKY0, Math.PI / 2 - C.th, dt);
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
  const SETS = [['The game today', false, null], ['The brush, all of it', true, {}], ['  without its strokes', true, { strokes: false }], ['  without its paper', true, { paper: false }], ['  without its land', true, { land: false }], ['  without its props', true, { props: false }]];
  async function measure(Z, w, h, note, wait) { // each way of drawing in turn: many pictures in one go into a hidden picture, so the GPU runs at its full clock and its coarse timer does no harm. It returns rows of [name, ms a picture, the middle of the runs]
    const dev = Z.gpu.dev, ctx = Z.gpu.ctx, tex = dev.createTexture({ size: [w, h], format: Z.gpu.fmt, usage: GPUTextureUsage.RENDER_ATTACHMENT }), N = 8, RUNS = 24, out = [], on = Object.assign({}, Z.X.on), old = [Z.i, Z.t]; if (!Z.q) return null; Z.gpu.ctx = Z.R.ctx = { getCurrentTexture: () => tex };
    try { for (const [ti, t] of [[0, 3], [1, Math.min(Z.takes[1].hit + 0.35, Z.takes[1].secs)]]) { pick(Z, ti); Z.t = t; for (let i = 0; i < 45; i++) ready(Z, w, h, 0.05); // the tiles round the eye arrive two a frame
      const rows = []; for (const [name, brush, off] of SETS) { Object.assign(Z.X.on, { strokes: true, paper: true, land: true, props: true }, off || {}); const v = []; for (let r = 0; r < RUNS; r++) { const enc = dev.createCommandEncoder(), B = Z.free.pop() || dev.createBuffer({ size: 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); for (let i = 0; i < N; i++) pass(Z, enc, brush, i === 0, i === N - 1, 1 / 480); enc.resolveQuerySet(Z.q, 0, 2, Z.qr, 0); enc.copyBufferToBuffer(Z.qr, 0, B, 0, 16); dev.queue.submit([enc.finish()]); const ms = await read(Z, B); if (r >= 6 && ms > 0) v.push(ms / N); if (wait) await wait(); }
        v.sort((a, b) => a - b); rows.push([name, v.length ? v[v.length >> 1] : NaN]); if (note) note(Z.T.kind, name); } out.push([Z.T.kind, rows]); } } finally { Object.assign(Z.X.on, on); Z.gpu.ctx = Z.R.ctx = ctx; tex.destroy(); pick(Z, old[0]); Z.t = old[1]; }
    return out;
  }
  function report(Z, m, w, h) { const L = ['FBF brush lab ' + FBF.BRUSHLAB + ' · recorded on ' + Z.takes[0].build + ' · ' + w + ' x ' + h + ' · ' + Z.gpu.name]; if (!m) L.push('This browser gives no GPU time.'); else for (const [k, r] of m) { L.push(k === 'fly' ? 'In flight, GPU ms a picture' : 'After the crash, GPU ms a picture'); for (const [n, v] of r) L.push(n + ': ' + v.toFixed(2)); } return L.join('\n'); }
  return { make: make, pick: pick, tick: tick, frame: frame, measure: measure, report: report };
})();
