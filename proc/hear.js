// What the game sounds like (build 226; spec 14): it reads what the sim does and tells the sound (proc/sound.js, on its own thread by proc/speaker.js). Nothing here changes the flight.
// Tony, 2026-12-24: "We are making the paper rustle, the wind, the water, the multiple props, and the crackle crunch followed by fluttering paper of a hard crash", and, with his final numbers from the
// sound lab, "ship it with the builder and expose em in the ui".
// - The breaks: each slot's summary (shared/layout.js) counts the broken glued ends, the snapped sticks and the peeled edges, so each new one is a crack at its own slot's time (look). The summary does
//   not say which stick broke, so a crack takes its loudness from the spread that the sound lab's two recorded crashes had, and its place from the side of the plane that the hit came to.
// - The hit: the speed that the ground or a tree takes from the plane in some milliseconds, and the fastest contact of each slot.
// - The flutter: each square that comes loose (the drawn frame's answer counts them) slows from the plane's speed to a sheet's fall, turns over, and lands. Edges that hang on beat in the wind.
// - The flight: the airspeed gives the wind. The strain that moves in the frame gives the creak: what the load on the wing changes, on top of what the air shakes loose.
// - The props: each engine's own speed, pull and blades (proc/motor.js). The stream: how near its water runs to the eye, as a line of sound (its loudness falls with the root of the distance).
// The sound's clock is the start of the newest slot that the GPU has told, so a slot's cracks spread over the frame that follows, and in slow motion they come apart as the picture does.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.hear = (function () {
  'use strict';
  const F = FBF, SD = F.sound, SP = F.speaker, L = F.LAYOUT, EV = SD.EV, NONE = 0xFFFFFFFF, NE = 5, CAP = 3000, NB = 24;
  const KG = 0.0482, V0 = 3.8, FALL = 1.0, BANK = 3; // KG, V0: the lab's small plane (kg) and its glide (m/s), where the flight's numbers were read. FALL: a paper square's own fall (m/s: 80 g/m^2 with a drag of about 1.3). BANK: the distance to the water (m) up to which the stream has its whole loudness
  const H = { A: SP.make(), on: true, P: Object.assign({}, SD.P0), dirty: true, // A: the speaker; on: the options' switch; P: the sliders
    t: 0, dt: 0, from: 0, base: 0, cut: true, glue: 0, snap: 0, peel: 0, edge: 0, m: 0, v: new Float64Array(3), n2: 1, dn: 0, push: 0, peak: 0, peakT: 0, riseT: 0, thumpT: -1, tapT: -1, tapV: 0, tapJ: -1, side: 0, // t: the game time of the newest told slot (s), dt: its time; the counts as last told; the plane's speed then; n2, dn: the wing's load squared (1 at rest), and how fast it changes
    loose: 0, bT: new Float64Array(NB), bN: new Float64Array(NB), bF: new Float64Array(NB), bV: new Float64Array(NB), bi: 0, // the batches of loose squares: when, how many, how long they fall, how fast they were
    ev: new Float64Array(5 * CAP), en: 0, until: -1, seed: 1, near: 0, nearN: 0, quiet: -1, frames: 0,
    q: { gate: { crash: 0, flight: 0, props: 0, river: 0 }, V: 0, creak: 0, ripple: 0, flowL: 0, flowR: 0, sheets: 0, mass: KG, near: 1, np: NE, props: Array.from({ length: NE }, (_, e) => [0, 0, 4, (e - 2) / 2, 0]) } };
  const EO = { T: 0, nb: 0, n: 0, can: 0, top: 0, P: 0 };
  const dice = () => { H.seed = (Math.imul(H.seed, 1664525) + 1013904223) | 0; return (H.seed >>> 8) * 5.9604644775390625e-8; }, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function reset(s) { // home, a throw, a set, a restore or a new flight: the counts start again at step s's summary, and nothing of the last crash rings on
    H.from = s || 0; H.base = 0; H.cut = true; H.t = 0; H.dt = 0; H.en = 0; H.until = -1; H.push = 0; H.peak = 0; H.thumpT = -1; H.tapT = -1; H.n2 = 1; H.dn = 0; H.loose = -1; H.bN.fill(0); }
  function crack(t, k, a, p) { if (H.en >= CAP) return; const o = 5 * H.en++, E = H.ev; E[o] = t; E[o + 1] = k; E[o + 2] = a; E[o + 3] = clamp(p, -0.9, 0.9); E[o + 4] = dice(); if (t > H.until) H.until = t; } // one break for the sound: its game time, its kind, its loudness, its place, its own dice (a break is a clean snap or a slow crunch by them)
  const place = () => H.side + 0.45 * (dice() + dice() - 1);
  function sideOf(f, o) { // where a contact lies across the view, from the plane's middle: -1 the left end of the plane, 1 the right one
    const e = F.nav.eye, dx = e[3] - e[0], dy = e[4] - e[1], l = Math.hypot(dx, dy); if (!(l > 1e-6)) return 0; return clamp(((f[o + 28] - f[o + 1]) * dy - (f[o + 29] - f[o + 2]) * dx) / l / Math.max(0.2, f[o + 27]), -0.8, 0.8); }
  function look(ring, s, Sx) { // step s's summary, in order (main.js's answer)
    if (s < H.from) return; const o = F.ring.at(ring, s), f = ring.f, u = ring.u, dt = f[o + 12], t0 = H.t, br = f[o + 15], snap = Math.floor(br / 4096), glue = br - 4096 * snap, peel = f[o + 16], edge = f[o + 17], M = f[o]; if (!(dt > 0) || !(M > 0)) return; H.t += dt; H.dt = dt;
    const vx = f[o + 4], vy = f[o + 5], vz = f[o + 6], v = H.v, hit = u[o + 25] !== NONE, va = hit ? f[o + 26] : 0;
    if (!H.base) { H.base = 1; H.glue = glue; H.snap = snap; H.peel = peel; H.edge = edge; H.m = M; v[0] = vx; v[1] = vy; v[2] = vz; return; } // a flight's first summary: what is broken already makes no sound
    if (hit && va > 0.25) H.side = sideOf(f, o);
    let n = Math.min(400, glue - H.glue); for (let i = 0; i < n; i++) crack(t0 + dt * dice(), EV.glue, Math.min(0.8, 0.11 * Math.pow(1.001 - dice(), -0.22)), place()); // most let go at their own strength, a few with more behind them
    n = Math.min(200, snap - H.snap); for (let i = 0; i < n; i++) { const r = dice(); crack(t0 + dt * dice(), EV.snap, 1 - 0.6 * r * r * r, place()); }
    n = Math.min(300, peel - H.peel); for (let i = 0; i < n; i++) { const r = dice(), x = r > 0.8 ? 5 * r - 4 : 0; crack(t0 + dt * dice(), EV.peel, 0.37 + 0.76 * x * x, place()); }
    n = Math.min(40, edge - H.edge); for (let i = 0; i < n; i++) crack(t0 + dt * dice(), EV.flap, 0.4, place());
    H.glue = glue; H.snap = snap; H.peel = peel; H.edge = edge;
    if (va > 0.25) { const j = u[o + 25], own = !Sx || (j < Sx.on.length && Sx.on[j] === 1); if ((j !== H.tapJ && t0 - H.tapT > 0.004) || t0 - H.tapT > 0.05 || va > 1.5 * H.tapV) { crack(t0, EV.tap, Math.min(1, va / 10) * Math.pow(Math.min(1, (own ? M : 0.002) / 0.05), 0.35), H.side); H.tapV = va; H.tapT = t0; H.tapJ = j; } } // the fastest contact of the slot: a stick that knocks on the ground or the wood
    if (Math.abs(M - H.m) < 1e-6 * M) { const ax = (vx - v[0]) / dt, ay = (vy - v[1]) / dt, az = (vz - v[2]) / dt + F.PHYS.g, a = Math.sqrt(ax * ax + ay * ay + az * az); // (a part that breaks off moves the plane's middle, and that is no push)
      H.push = H.push * Math.exp(-dt / 0.006) + (hit ? a * dt : 0); thump(t0);
      const x = Math.min(30, a * a / (F.PHYS.g * F.PHYS.g)), was = H.n2; H.n2 += (x - H.n2) * (1 - Math.exp(-dt / 0.02)); H.dn += (Math.abs(H.n2 - was) / dt - H.dn) * (1 - Math.exp(-dt / 0.15)); }
    H.m = M; v[0] = vx; v[1] = vy; v[2] = vz;
  }
  function thump(t) { // the ground takes the plane's speed in one or some blows. push: the speed (m/s) that it took in the last 6 ms. A blow sounds once it is past its peak, or after 6 ms
    if (H.push > 0.5) { if (H.peak === 0) H.riseT = t; if (H.push > H.peak) { H.peak = H.push; H.peakT = t; } if ((H.push < 0.8 * H.peak || t - H.riseT > 0.006) && t - H.thumpT > 0.012) { crack(H.riseT, EV.thump, Math.min(1.4, Math.sqrt(0.22 * H.peak) * Math.pow(H.m / KG, 0.18)), 0.4 * H.side); H.thumpT = t; H.peak = H.push; H.riseT = t; } }
    else { if (H.peak > 0.5 && t - H.thumpT > 0.012) { crack(H.riseT, EV.thump, Math.min(1.4, Math.sqrt(0.22 * H.peak) * Math.pow(H.m / KG, 0.18)), 0.4 * H.side); H.thumpT = t; } H.peak = 0; } }
  function sheets(n, ring, Wn) { // the drawn frame's count of the loose squares: the new ones fall from here
    if (!H.base || ring.newest < 0) return; const more = H.loose < 0 ? 0 : n - H.loose; H.loose = n; if (more <= 0) return; const o = F.ring.at(ring, ring.newest), f = ring.f, V = Math.hypot(f[o + 4], f[o + 5], f[o + 6]), up = Wn ? clamp(f[o + 3] - F.world.heightAt(Wn, f[o + 1], f[o + 2]), 0, 60) : 0, T = (up + 0.08) / FALL, b = H.bi = (H.bi + 1) % NB; // (the first count after a new start is what already lies there)
    H.bT[b] = H.t; H.bN[b] = more; H.bF[b] = T; H.bV[b] = V;
    for (let i = 0, k = Math.min(60, more); i < k; i++) { const Ti = T * (0.6 + 0.8 * dice()), p = place(); for (let t = 0.25 * dice(); t < Math.min(Ti, 2.5); t += 0.08 + 0.2 * dice()) crack(H.t + t, EV.turn, clamp((0.2 + 0.8 * dice()) * away(V, t), 0, 1), p); if (Ti < 6) crack(H.t + Ti, EV.land, 0.5 * away(V, Ti), p); } } // it turns over about six times a second, as the lab's did
  const away = (V, t) => 1 / (1 + V * t / 4); // the plane flies on, and what it lost falls behind: at 4 m it has half of its loudness
  function flutter() { // the power that the air puts into the loose squares and the edges that hang on (W/m^2, as the lab's runs had it), into q
    const q = H.q; let w = 0, c = 0; for (let b = 0; b < NB; b++) if (H.bN[b] > 0) { const t = H.t - H.bT[b]; if (t > 1.4 * H.bF[b] || t > 8) { H.bN[b] = 0; continue; } const v = FALL + (H.bV[b] - FALL) * Math.exp(-t / 0.25); w += H.bN[b] * 0.44 * v * v * v * away(H.bV[b], t); c += H.bN[b]; }
    const x = Math.min(12, 0.5 * q.V); w += Math.max(0, H.edge - Math.max(0, H.loose)) * 0.147 * x * x * x; const p = 0.5 + 0.3 * H.side; q.flowL = w * (1 - p); q.flowR = w * p; q.sheets = c; return w; }
  function hearing(G) { // is there someone to hear it: the switch is on, the page shows, and the game runs
    return H.on && !document.hidden && !G.testing && !G.C.paused && G.run; }
  function tick(G, now) { // once each refresh (proc/main.js's frame), after the steps went to the GPU
    const A = H.A; if (!A.post) { H.en = 0; return; } const q = H.q, gate = q.gate, K = G.K, C = G.C, Wn = G.Wn;
    if (!hearing(G)) { rest(now); return; } H.quiet = -1; SP.play(A, true);
    const P = H.P, top = F.clock.top(C), low = Math.min(C.bottom, top); if (P.tLo !== low || P.tHi !== top) { P.tLo = low; P.tHi = top; H.dirty = true; } // the pitch goes with the options' own two pips of the time
    const fly = K[0] === 1, ring = G.ring; if (ring.newest >= 0) { const o = F.ring.at(ring, ring.newest), f = ring.f; q.V = Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]); if (f[o] > 0) q.mass = f[o]; }
    const v = Math.min(12, q.V) / V0, v3 = v * v * v, size = q.mass / KG; q.creak = 0.008 * q.mass * H.dn + 1.5e-4 * Math.sqrt(size) * v3; q.ripple = 5.6e-6 * Math.pow(size, 0.65) * v3 * (1 + 0.6 * H.dn); // the frame holds about 16 mJ a kg at rest in the air, and half of what the load changes goes through it (the lab's glides: 0.1 to 0.8 mW in the sticks, 6 uW in the paper)
    const M = Wn && Wn.grow ? Wn.grow.motor : null, KP = F.keeper, turn = fly && K[35] === 1 && !!M; for (let e = 0; e < NE; e++) { const p = q.props[e]; if (turn && ((K[KP.EM] >> e) & 1)) { F.motor.run(M, K[KP.EA + e], K[KP.EX + e] === 1, K[KP.ET + e], K[34], EO, K[KP.EB + e]); p[0] = EO.n; p[1] = EO.T; p[2] = K[KP.EB + e]; p[4] = EO.nb; } else { p[0] = 0; p[1] = 0; p[4] = 0; } }
    if (H.nearN-- <= 0) { H.nearN = 12; const V = Wn && Wn.Wd ? Wn.Wd.valley : null, e = F.nav.eye; H.near = V && G.R.valley ? 1 / Math.sqrt(Math.max(1, F.valley.water(V, e[0], e[1], e[2]) / BANK)) : 0; } // the stream, as the eye stands to it
    const w = flutter(); gate.crash = H.t < H.until + 1 || w > 0.05 ? 1 : 0; gate.flight = fly ? 1 : 0; gate.props = fly ? 1 : 0; gate.river = H.near > 0 ? 1 : 0; q.near = H.near;
    SP.send(A, H.t - H.dt, F.clock.scale(C), H.cut, q, H.en ? H.ev.slice(0, 5 * H.en) : null, H.dirty ? P : null); H.en = 0; H.cut = false; H.dirty = false;
  }
  function rest(now) { // nobody hears it: the sound fades, and then the thread stops
    const A = H.A; H.en = 0; if (!A.plays) return; const t = now === undefined ? performance.now() : now, g = H.q.gate; if (H.quiet < 0) H.quiet = t; g.crash = 0; g.flight = 0; g.props = 0; g.river = 0; SP.send(A, H.t, 1, false, H.q, null, null); if (now === undefined || t - H.quiet > 400) SP.play(A, false); }
  function wake() { if (!H.on || H.A.ctx) return; SP.open(H.A, { warm: Float64Array.from(trial(1)), P: H.P, a: SD.pack(new Float64Array(SD.WORDS), 0, 1, false, H.q) }); } // the first touch or key: a browser lets a page make sound from then on
  function attach() { for (const n of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(n, wake, { passive: true }); document.addEventListener('visibilitychange', function () { if (document.hidden) rest(); }); }
  function set(on, P) { H.on = on; if (P) for (const k in H.P) if (Number.isFinite(P[k])) H.P[k] = P[k]; H.dirty = true; } // the options (proc/opts.js)
  function line() { const A = H.A; return 'sound ' + (!H.on ? 'off' : !A.ctx ? 'waits for a touch' : A.why && !A.how ? A.why : A.ms < 0 ? 'starts' : A.ms.toFixed(2) + ' ms a frame (its line ' + SP.LINE.toFixed(2) + (A.ms > SP.LINE ? ', over' : '') + ') on ' + A.how); } // for the options' Sound tab (proc/perf.js)

  // ---- the cost of the heaviest moment, on the page's thread with its fine clock (test/accept.js, test/unit.js): five props, the wind and the water, and the large plane's crash in slow motion
  function trial(size) { const ev = []; let sd = 7; const r = () => { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; return (sd >>> 8) * 5.9604644775390625e-8; }; const put = (n, k, a, T) => { for (let i = 0; i < n * size; i++) ev.push([0.02 + T * r() * r(), k, a * (0.6 + 0.4 * r()), 1.6 * r() - 0.8, r()]); }; put(1575, EV.glue, 0.2, 0.26); put(70, EV.snap, 1, 0.03); put(460, EV.peel, 0.5, 0.5); put(128, EV.tap, 0.6, 0.5); put(458, EV.turn, 0.5, 0.9); put(90, EV.land, 0.5, 1.2); put(3, EV.thump, 1, 0.03); return ev.flat(); } // the counts and the times of the lab's large crash
  async function cost(P, breathe) { // ms of CPU for a 16.7 ms frame: the mean and the worst frame. The first two of three passes only let the browser ready its fast code
    const q = { gate: { crash: 1, flight: 1, props: 1, river: 1 }, V: 4, creak: 6e-4, ripple: 1.5e-5, flowL: 60, flowR: 60, sheets: 200, mass: 0.227, near: 1, props: [-1, -0.5, 0, 0.5, 1].map((x) => [14.2, 0.093, 4, x, 3.36]) }, a = new Float64Array(SD.WORDS), n = 512, l = new Float32Array(n), r = new Float32Array(n), dt = n / SP.RATE, out = { ms: 0, worst: 0, peak: 0, bad: 0, first: -1 }, ev = Float64Array.from(trial(1)), N = 150;
    for (let pass = 0; pass < 3; pass++) { const S = SD.make(SP.RATE, 3); let sum = 0, t = -0.1; out.worst = 0; SD.set(S, P || SD.P0); SD.clock(S, t, 1, true); SD.events(S, ev);
      for (let f = 0; f < N; f++) { const s = f < 6 ? 1 : f < 110 ? 0.13 : 1; t += s * dt; SD.read(S, SD.pack(a, t, s, false, q)); const t0 = performance.now(); SD.render(S, l, r, n); const e = (performance.now() - t0) / dt / 60; sum += e; if (e > out.worst) out.worst = e;
        for (let i = 0; i < n; i++) { const x = Math.max(Math.abs(l[i]), Math.abs(r[i])); if (!(x <= 1)) out.bad++; if (x > out.peak) out.peak = x; if (x > 0.3 && out.first < 0) out.first = S.gt; } if (breathe && f % 30 === 29) await breathe(); }
      out.ms = sum / N; }
    return out; }
  return { H: H, reset: reset, look: look, sheets: sheets, tick: tick, rest: rest, attach: attach, wake: wake, set: set, line: line, cost: cost, flutter: flutter };
})();
