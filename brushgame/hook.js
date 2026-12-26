// The brush in the whole game, as a page of its own to fly and to judge (brushgame/index.html). The game's modules are the build's own. This one stands between them: where the game draws its picture, the brush draws it (brushlab/brush.js and land.js),
// and nothing else of the game changes: the steps, the view, the logic and the page are the build's. The main game's own page (index.html) knows nothing of it.
// Today's drawing (render/render.js) still paints the small viewport, the accept test and the first pictures until the brush is ready. Tony's one setting, still strokes or strokes on the ground (2026-12-25: "Keep both as a setting"), stands on the Graphics tab.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.hook = (function () {
  'use strict';
  const F = FBF, KEY = 'fbf2.brush', TEST = 1; // TEST: this page's own number
  const AIM = 0.85, LEAST = 3, MOST = 8; // the share of a refresh that the GPU may fill (proc/pacer.js's CUT), and the least and the most ms of the GPU that a picture gets (Claude's numbers)
  const O = { still: true }, was = { ready: F.render.ready, draw: F.render.draw, destroy: F.render.destroy, wheels: F.render.wheels, answer: F.perf.answer, attach: F.perf.attach, options: F.opts.attach, music: F.music.attach, get: F.store.get, put: F.store.put };
  let B = null, making = null; // B: the brush of the game's own renderer. X: the brush, L: its land, T: its trees (brushgame/grove.js), where the page has them
  const Trees = F.grove || null;
  const game = () => F.main.G;
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.still === false) O.still = false; } catch (e) { /* the starts */ }

  async function make(R) { // the brush beside the renderer R, and the land of the valley that the plane flies in
    const G = game(), X = await F.brush.create(R, G.Sx && G.Sx.St === R.E.St ? G.Sx.mrk : new Uint32Array(R.E.m)), V = F.world.valleyOf(G.Wn.Wd), L = await F.land.create(R.dev, V); if (Trees) X.woods = Trees.open(R.dev); await F.land.attach(X, L);
    const b = { X: X, L: L, t: 0, hs: NaN, k: 0, caps: -1, sun: NaN, view: new Float32Array(16), spun: new Float32Array(R.E.St.props.length), way: [0, 0, 0], ahead: { x: 0, y: 1 }, spent: new Map(), ts: null, tc: null, tr: null }; if (Trees) await Trees.make(G, b); return b;
  }
  F.render.ready = async function (R) { await was.ready(R); const G = game(); if (R.E === G.E && !G.testing) { B = null; try { B = await make(R); } catch (e) { N.err = String(e && e.message || e); } } return R; };
  if (Trees) { const flush = F.touch.flush, create = F.engine.create, record = F.engine.recordSteps; F.touch.flush = function (T, I, fn, on) { flush(T, I, fn, on); if (B) Trees.look(game(), B); }; F.engine.create = function (gpu, St, W, Air) { if (W === game().Wn && !game().testing) Trees.world(W); return create(gpu, St, W, Air); };
    F.engine.recordSteps = function (E, enc, first, k, ts) { record(E, enc, first, k, ts); if (B && k > 0 && E === game().E && !game().testing) Trees.after(game(), B, enc); }; } // the steps' wood goes in where proc/main.js hands the fingers to the steps
  F.render.destroy = function (R) { if (B && B.X.R === R) { if (Trees) Trees.drop(B); F.brush.drop(B.X); B = null; } was.destroy(R); };
  F.render.wheels = function (R, f, n) { for (let i = 0; i < n; i++) f[16 * i + 11] = f[16 * i + 1] === 1 && f[16 * i + 4] !== 0 ? 0.32 : 0; was.wheels(R, f, n); }; // a hamster's wheel that shakes (proc/main.js's wheelsDraw moves it to and fro) shakes in its strokes too

  function room(G, fn) { // the ms that this picture may take: what the steps of the physics, at the game's pace, leave of the time between two pictures
    const Q = G.Q, per = Q.period * Q.N, need = fn[F.FN.pace] * per / 1000 * Q.slotMs, rest = Math.max(0, fn[F.FN.ansVis]) + (G.pipOn ? Math.max(0, fn[F.FN.ansPip]) : 0); return Math.max(LEAST, Math.min(MOST, AIM * per - need - rest));
  }
  function spin(G, dt) { // how much each prop turns: all of it while its engine gives a pull, and none on an engine that is off, empty or no longer on the plane. It takes a moment to come and to go
    const K = G.K, KP = F.keeper, St = G.St, P = St.places || (St.places = F.grown.places(St)), fly = F.main.internals.flying(); for (let i = 0; i < B.spun.length; i++) { const e = P.of[i], on = fly && G.Sx.on[St.props[i][0]] && (K[KP.EM] >> e) & 1 && K[29] !== 1 && K[KP.EX + e] !== 1 && K[KP.EP + e] > 1e-4 ? 1 : 0; B.spun[i] += (on - B.spun[i]) * (1 - Math.exp(-dt / 0.15)); if (Math.abs(on - B.spun[i]) < 0.01) B.spun[i] = on; }
  }
  F.render.draw = function (R, enc, vp, fn, ts, aim) {
    const G = game(), FN = F.FN; if (!B || B.X.R !== R || !aim || G.testing) { if (!B && !making && aim && !G.testing && R === G.R && !N.err) making = make(R).then((b) => { making = null; if (G.R === R) B = b; }, (e) => { making = null; N.err = String(e && e.message || e); }); return was.draw(R, enc, vp, fn, ts, aim); }
    const X = B.X, L = B.L, Wn = G.Wn, dt = Math.min(0.1, Math.max(0, fn[FN.dt])), g = G.C.paused ? 0 : dt * fn[FN.scale], e = F.nav.eye, mid = F.nav.at, V = F.world.valleyOf(Wn.Wd); if (V !== L.V) { F.land.move(L, V); B.hs = NaN; }
    if (Wn.Wd.capsVer !== B.caps) { B.caps = Wn.Wd.capsVer; F.brush.trunks(X, Wn.Wd.caps); } if (G.C.k < B.k) X.jump = 1; B.k = G.C.k; F.brush.follow(X, G.Sx.mrk, G.Sx.ver, 1); spin(G, dt); B.t += g; X.on.paper = R.paper; X.hi = null;
    if (R.valley) { const s = F.valley.station(V, mid[0], mid[1]); F.land.update(L, s, !(Math.abs(s - B.hs) < 40)); B.hs = s; const a = F.valley.axis(V, s), sx = a.x, sy = a.y, c = F.valley.axis(V, s + 300), look = Math.atan2(c.x - sx, c.y - sy); if (!(Math.abs(B.sun - B.sun) < 1)) B.sun = look; const d = Math.atan2(Math.sin(look - B.sun), Math.cos(look - B.sun)); B.sun += d * (1 - Math.exp(-dt / 15));
      const S = F.render.SKY, all = S.day + S.night, q = ((F.main.internals.sky.t % all) + all) % all, moon = q >= S.day; F.land.sunAt(moon ? (q - S.day) / S.night : q / S.day, B.sun, B.way); F.nav.lookAt(B.view, e);
      X.hi = { s: s, eye: e, view: B.view, fov: e[6], asp: R.w / R.h, w: R.w, h: R.h, sun: B.way, moon: moon, still: O.still, season: 0, mesh: Wn.mesh, ground: Wn.ground, low: F.world.heightAt(Wn, e[0], e[1]) };
      if (Trees) { const o = G.ring.newest >= 0 ? F.ring.at(G.ring, G.ring.newest) : -1, f = G.ring.f, vx = o < 0 ? 0 : f[o + 4], vy = o < 0 ? 0 : f[o + 5], v = Math.hypot(vx, vy); if (v > 0.3) { B.ahead.x = vx / v; B.ahead.y = vy / v; } B.cam = B.cam || { eye: e, view: B.view, fov: 0 }; B.cam.fov = e[6]; Trees.show(G, B, B.cam, B.ahead, R.w, R.h, dt); } }
    X.S.time = room(G, fn); F.steps.felt(X.S, dt); if (ts !== B.ts) { B.ts = ts; B.tc = ts ? { querySet: ts.querySet, beginningOfPassWriteIndex: ts.beginningOfPassWriteIndex } : undefined; B.tr = ts ? { querySet: ts.querySet, endOfPassWriteIndex: ts.endOfPassWriteIndex } : undefined; }
    F.brush.draw(X, enc, vp, fn, { t: B.t, dt: g, rt: dt, tc: B.tc, tr: B.tr, aim: aim, spin: (i) => B.spun[i], over: (p) => { if (R.across) { p.setPipeline(R.pipe); p.setBindGroup(0, R.bg); p.draw(R.E.St.nT * 4, 1, R.E.nS * 4); } if (X.hi && Trees) Trees.over(B, p); if (R.bn > 0) F.render.birdPaint(R, p, 0); } }); // the sticks across bare squares and the birds have the game's own drawing
    B.spent.set(G.frameNo + 1, X.S.spent); N.time = X.S.time; let got = 0, ask = 0; for (const k in X.S.got) { got += X.S.got[k]; ask += X.S.asked[k]; } N.got += got; N.ask += ask;
  };

  // ---- The numbers of a flight, for Tony to send: what the GPU and the CPU took since the page opened or since the last copy
  const N = { err: '', time: 0, got: 0, ask: 0, draw: [], step: [], hit: [], win: [], cpu: [], late: 0, n: 0, from: performance.now() }, keep = (a, v) => { if (v > 0 && v < 400) { if (a.length >= 4000) a.shift(); a.push(v); } };
  F.perf.answer = function (P, ago, fn) { // the GPU's times for the picture of ago frames before: the painter learns what its steps cost here
    was.answer(P, ago, fn); const G = game(), FN = F.FN, f = G.frameNo - ago; if (!B) return; const sp = B.spent.get(f); if (sp !== undefined) { B.spent.delete(f); if (B.spent.size > 32) B.spent.clear(); F.steps.saw(B.X.S, fn[FN.ansDraw], sp); keep(N.draw, fn[FN.ansDraw]); keep(N.win, fn[FN.ansPip]); }
    if (!G.testing && !G.C.paused && F.main.internals.flying()) { const o = G.ring.newest >= 0 ? F.ring.at(G.ring, G.ring.newest) : -1; keep(o >= 0 && G.ring.u[o + 14] & F.LAYOUT.flag.touch ? N.hit : N.step, fn[FN.ansStep]); }
  };
  { const frame = F.perf.frame; F.perf.frame = function (P, fn, k, late) { frame(P, fn, k, late); N.n++; if (late) N.late++; keep(N.cpu, fn[F.FN.cpu]); }; }
  const at = (a, q) => { if (!a.length) return 'no time'; const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))].toFixed(2); }, row = (n, a) => n + ': ' + at(a, 0.5) + ' (95% under ' + at(a, 0.95) + ', 99% under ' + at(a, 0.99) + ')';
  function numbers() { const G = game(), X = B && B.X; return ['Fold & Fly build ' + F.BUILD.id + ' in brush, test ' + TEST + ' · ' + G.canvas.width + ' x ' + G.canvas.height + ' · ' + (G.gpu ? G.gpu.name : 'no GPU'), (O.still ? 'Still strokes' : 'Strokes on the ground') + ', ' + ((performance.now() - N.from) / 1000).toFixed(0) + ' s, ' + N.n + ' pictures, ' + N.late + ' late', 'GPU ms:', '  ' + row('a picture in brush', N.draw), '  ' + row('the small viewport', N.win), '  ' + row('a step in free flight', N.step), '  ' + row('a step with a contact', N.hit), 'CPU ms a picture: ' + at(N.cpu, 0.5) + ' (95% under ' + at(N.cpu, 0.95) + ', 99% under ' + at(N.cpu, 0.99) + ')',
    'The painter: ' + (N.ask ? Math.round(100 * N.got / N.ask) : 0) + '% of its steps, ' + N.time.toFixed(1) + ' ms for the newest picture' + (X ? ', a price is worth ' + X.S.rate.toFixed(2) : '') + (Trees && B ? '\n' + Trees.say(B) : '') + (N.err ? '\nThe brush stopped: ' + N.err : '')].join('\n'); }
  function fresh() { for (const k of ['draw', 'step', 'hit', 'win', 'cpu']) N[k].length = 0; N.late = N.n = N.got = N.ask = 0; N.from = performance.now(); }

  F.opts.attach = function (G, $) { was.options(G, $); const a = $('brushStill'), b = $('brushLie'), c = $('brushCopy'), show = () => { a.setAttribute('aria-pressed', O.still ? 'true' : 'false'); b.setAttribute('aria-pressed', O.still ? 'false' : 'true'); }; // the setting, and the button that copies the numbers
    for (const x of [a, b]) x.onclick = function () { O.still = x === a; show(); try { localStorage.setItem(KEY, JSON.stringify({ still: O.still })); } catch (e) { /* for this page's life */ } }; show();
    c.onclick = function () { const t = numbers(), done = (ok) => { c.textContent = ok ? 'Copied' : 'Not copied'; if (ok) fresh(); setTimeout(function () { c.textContent = 'Copy numbers'; }, 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => done(true), () => done(false)); else done(false); }; };
  F.perf.attach = function (P, $) { was.attach(P, $); const e = $('perfBuild'); if (e) e.textContent += ', in brush, test ' + TEST; };
  F.music.attach = (p) => was.music('../' + p); // the page lies in a folder of its own
  F.store.get = (k) => was.get(k + '.brush'); F.store.put = (k, v, now) => was.put(k + '.brush', v, now); // and it keeps its own saved flight, so the main game's stays as it is
  return { O: O, N: N, numbers: numbers, brush: () => B };
})();
