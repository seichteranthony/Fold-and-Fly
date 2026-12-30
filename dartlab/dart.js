// One paper dart and its flight. Tony, 2026-12-30: "hits crumple it nice and realistic till it can't fly. The spider mends, but stopped is stopped, there is only one magic lifting wind that starts us off at 2/3rds treetop height."
// - The wind takes the dart off the ground once, at its start, and lets it go at its own glide. No other wind blows.
// - The finger bends the wings' back edges and the tail's corner (spec 10.4). They spring back when it lets go.
// - The air, the ground and the wood push on the live sheet (sheet.js, air.js). A crumpled dart has the shape that the hit left, and it flies as that shape flies.
// - Charlotte mends one crease at a time while the dart moves: the back edges and the tail first, then the worst place.
// - When the dart lies still, its flight is over, and nothing starts it again.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.dart = (function () {
  'use strict';
  const D2R = Math.PI / 180, P = { // Claude's numbers, for play feel, but for the ones marked b94 (build 94's)
    rate: 240, turn: 480, hit: 960, // steps a second in free flight, when it turns fast or is crumpled, and near something hard
    lift: 2.6, wob: 0.22,        // s: how long the wind carries the dart; rad: how much it rocks on the way
    tab: 20, rud: 10, span: 200, tabMax: 45, tabMin: -30, rudMax: 6, rudGain: 2, back: 0.09, // b94: a drag of span px bends a wing's edge by 20 degrees and the tail by 10. rudGain: the live corner is smaller than b94's row, so it bends more. back (s): how fast an edge springs back
    still: 0.4, stillFor: 0.6,   // b94: m/s and s
    mend: 0.14, walk: 1.2, worth: 0.12, web: 3, // s for one crease; m/s; the damage (rad) that is worth her work; how stiff her webs hold the place while she works
    pace: 0.6, slow: 0.15, soft: 1.2, hard: 3.5, ahead: 0.16, linger: 0.45, wIn: 12, wOut: 3 // the game's clock: 0.6 of real time, and 0.15 in a hit (Tony's 15%). soft, hard: m/s of the hit for no slow motion and for all of it. ahead (s): it looks so far ahead for a hit. linger (real s): it stays slow after the last new crease
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  function make(old) { // old: build 94's fold engine and flight model (old.fold, old.fly), for the folds, the balance and the lattice
    const F = FBF.sheet, list = old.fold.buildDart(), plane = old.fly.planeFromList(list), trim = old.fly.findTrim(plane), S = F.make(old.fold.solve(list)), A = FBF.dartair.make(S, plane), n = S.n;
    const D = { S: S, A: A, trim: { V: trim.V, a: trim.alpha, g: trim.gamma }, W: { near: false, g: new Float64Array(3 * n), x0: new Float64Array(3 * n), wood: new Float64Array(8 * 256), nw: 0, pull: null }, world: null, mode: 'still', t: 0, rest: 0, acc: 0, tick: 0, hand: { L: 0, R: 0, rud: 0 }, edge: { L: 0, R: 0, rud: 0 }, clock: { s: P.pace, v: 0, goal: P.pace, hold: 0 }, lift: null, pilot: FBF.pilot.make(), last: 0, hits: 0, crisp: 0, flown: 0, from: [0, 0], C: null, old: old, touched: false };
    D.tabs = { L: [], R: [], rud: [] }; for (let i = 0; i < S.nH; i++) { const k = S.hf[i]; if (k !== 1 && k !== 2) continue; F.angle(S, S.X, i, true); const h = S.hi[i], c = k === 1 ? 2 : 0, back = S.X[3 * h.c + 1] < S.X[3 * h.d + 1] ? 6 : 9; const s = Math.sign(F.G[back + c]) || 1; D.tabs[k === 1 ? h.s : 'rud'].push([i, s]); } // which way each edge's bend turns it: up for a wing, to the right for the tail
    settle(D); D.C = crew(D); return D;
  }
  function settle(D) { // the folds are set so that the dart, bent by its own flight, has the folded shape (as a folder's hand creases a dart that flies true)
    const S = D.S, A = D.A, T = D.trim, F = FBF.sheet, R = D.old.fly.bodyToWorld(T.a, 0, 0, T.g, 0), v = [0, T.V * Math.cos(T.g), T.V * Math.sin(T.g)], h = 1 / P.rate; for (let k = 0; k < 5; k++) { F.home(S); F.set(S, [0, 0, 0], R, v); A.old.fill(1e9); const a = new Float64Array(S.nH); for (let i = 0; i < 36; i++) { F.frame(S); if (i % 2 === 0) FBF.dartair.blow(A, 1); F.step(S, h, { near: false, nw: 0 }); if (i >= 28) for (let j = 0; j < S.nH; j++) a[j] += F.angle(S, S.x, j) / 8; } for (let j = 0; j < S.nH; j++) S.pre[j] = clamp(S.pre[j] - 0.9 * F.wrap(a[j] - S.hd[j]), -0.2, 0.2); } F.home(S);
  }
  function lay(D, x, y, th, high) { // a new dart on the ground at (x, y), its nose to the heading th (rad from +y toward +x). The wind carries it up by high m
    const S = D.S, F = FBF.sheet, w = D.world, q = Math.sin(th), e = Math.cos(th), lean = Math.atan2(w.h(x + 0.12 * q, y + 0.12 * e) - w.h(x - 0.12 * q, y - 0.12 * e), 0.24), R = turn(th, lean, 0); let z = -1e9; for (let i = 0; i < S.n; i++) { const a = S.X[3 * i], b = S.X[3 * i + 1], c = S.X[3 * i + 2]; z = Math.max(z, w.h(x + R[0] * a + R[1] * b + R[2] * c, y + R[3] * a + R[4] * b + R[5] * c) - (R[6] * a + R[7] * b + R[8] * c)); } z += 0.002; // it lies on its lowest point
    F.home(S); F.set(S, [x, y, z], R, [0, 0, 0]); D.A.old.fill(1e9); D.lift = { t: 0, p: [x, y, z], th: th, high: high, lean: lean, over: 0, open: 0 }; D.mode = 'lift'; D.t = 0; D.rest = 0; D.acc = 0; D.tick = 0; D.hits = 0; D.crisp = 0; D.touched = false; D.from = [x, y]; D.flown = 0; D.hand.L = D.hand.R = D.hand.rud = 0; D.pilot = FBF.pilot.make(); D.edge.L = D.edge.R = D.edge.rud = 0; Object.assign(D.clock, { s: P.pace, v: 0, goal: P.pace, hold: 0 }); D.C = crew(D); S.hard = 0; bend(D, 0); return D;
  }
  function turn(th, pitch, roll) { // the turn body to world: the heading, the nose up by pitch, the right wing down by roll
    const c = Math.cos(th), s = Math.sin(th), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll), f = [s * cp, c * cp, sp], r0 = [c, -s, 0], u0 = [-s * sp, -c * sp, cp], r = r0.map((v, i) => v * cr - u0[i] * sr), u = u0.map((v, i) => v * cr + r0[i] * sr); return [r[0], f[0], u[0], r[1], f[1], u[1], r[2], f[2], u[2]];
  }
  function carried(D, t, o) { // where the wind wants the dart t s after it takes it: the middle, its speed, and its turn
    const L = D.lift, T = P.lift, s = clamp(t / T, 0, 1), g = D.trim.g, V = D.trim.V, d = V * Math.cos(g) * T * (s * s * s - 0.5 * s * s * s * s), dv = V * Math.cos(g) * s * s * (3 - 2 * s), vz = V * Math.sin(g), z = L.high * s * s * (3 - 2 * s) + T * vz * (s * s * s - s * s), zv = L.high * 6 * s * (1 - s) / T + vz * (3 * s * s - 2 * s), c = Math.cos(L.th), q = Math.sin(L.th), k = ease((s - 0.55) / 0.45), way = Math.min(0.75, Math.atan2(zv, Math.max(0.8, dv))) * ease(s / 0.3);
    o.p = [L.p[0] + d * q, L.p[1] + d * c, L.p[2] + z]; o.v = [dv * q, dv * c, zv]; o.R = turn(L.th, L.lean * (1 - ease(s / 0.3)) + way * (1 - k) + (g + D.trim.a) * k, P.wob * Math.sin(5.2 * t) * ease(s / 0.2) * (1 - k) + (L.over ? L.over * (1 - ease((s - 0.1) / 0.36)) : 0)); return o; // over: the first dart lies on its back (house.js), and the wind turns it over once it is clear of the ground
  }
  const o1 = {}, o2 = {};
  function wind(D) { // the wind's hold on each point while it carries the dart. It lets go as the air takes over
    const S = D.S, t = D.lift.t, a = carried(D, t, o1), b = carried(D, t + 0.01, o2), k = 1 - ease((t / P.lift - 0.8) / 0.2), f = S.f, X = D.lift.open > 0 ? FBF.house.shape(D, D.lift.open) : S.X; for (let i = 0; i < S.n; i++) { const j = 3 * i, m = S.m[i]; for (let c = 0; c < 3; c++) { const r = 3 * c, x = a.p[c] + a.R[r] * X[j] + a.R[r + 1] * X[j + 1] + a.R[r + 2] * X[j + 2], y = b.p[c] + b.R[r] * X[j] + b.R[r + 1] * X[j + 1] + b.R[r + 2] * X[j + 2]; f[j + c] += k * m * (700 * (x - S.x[j + c]) + 45 * ((y - x) / 0.01 - S.v[j + c]) + (c === 2 ? 9.81 : 0)); } }
  }
  const curve = (px, full) => { const x = clamp(px / P.span, -1, 1); return full * (0.75 * x * x * x + 0.25 * x); }; // b94: soft near the start of a drag
  function gain(D) { const u = D.S.u, v = Math.max(0.1, Math.hypot(u[0], u[1], u[2])); return clamp(D.trim.V * D.trim.V / (v * v), 0.25, 1); } // b94: at a higher speed the same drag bends less
  function bend(D, dt) { // the finger's bends go to the folds' angles at rest
    const E = D.edge, H = D.hand, S = D.S, on = D.mode === 'fly', k = 1 - Math.exp(-dt / P.back); for (const e of ['L', 'R', 'rud']) { const w = on ? H[e] + D.pilot[e] : 0; E[e] += (w - E[e]) * (dt > 0 ? k : 1); for (const [i, s] of D.tabs[e]) S.hc[i] = s * E[e] * D2R * (e === 'rud' ? P.rudGain : 1); } FBF.sheet.rest(S);
  }
  function near(D) { // is something hard near the dart, and how fast does it come? It fills the ground under each point and the wood round the dart
    const S = D.S, W = D.W, w = D.world, x = S.x, u = S.u, g = W.g, sp = Math.hypot(u[0], u[1], u[2]), c = S.c, reach = 0.24; let low = 0; W.nw = 0; let due = 0; const wd = w.wood(c, u, reach + sp * P.ahead); // w.wood: the lines of wood within a distance (f) and their count (n)
    for (let k = 0; k < wd.n; k++) { const o = 8 * k, f = wd.f, ax = f[o], ay = f[o + 1], az = f[o + 2], r = f[o + 3], bx = f[o + 4] - ax, by = f[o + 5] - ay, bz = f[o + 6] - az, bb = bx * bx + by * by + bz * bz || 1e-9, far = (q) => { const px = c[0] + q * u[0] - ax, py = c[1] + q * u[1] - ay, pz = c[2] + q * u[2] - az, s = clamp((px * bx + py * by + pz * bz) / bb, 0, 1); return Math.hypot(px - s * bx, py - s * by, pz - s * bz) - r; }; const d0 = far(0); if (d0 < reach + sp / 60 && W.nw < 256) { W.wood.set(f.subarray(o, o + 8), 8 * W.nw++); } for (let q = 0.02; q <= P.ahead; q += 0.02) { const d = far(q); if (d < 0.045) { due = Math.max(due, (d0 - d) / q); break; } } }
    // The ground may stand up steep before the dart (a bank of the valley), so it is looked at where the dart is and where it will be with the next look, and each point has the slope of its own place
    const q = 0.02 + 0.05 * D.clock.s, nose = sp > 0.1 ? 0.16 / sp : 0, h = c[2] - Math.max(w.h(c[0], c[1]), w.h(c[0] + q * u[0], c[1] + q * u[1]) - q * u[2], w.h(c[0] + (q + nose) * u[0], c[1] + (q + nose) * u[1]) - q * u[2]); if (h < reach + 0.1 + 0.05 * sp) { const e = 0.02; let k = 0, deep = 1e9; for (let i = 0; i < S.n; i++) { const j = 3 * i, z = w.h(x[j], x[j + 1]), d = Math.min(x[j + 2] - z, x[j + 2] + q * u[2] - w.h(x[j] + q * u[0], x[j + 1] + q * u[1])); g[j] = z; W.x0[j] = x[j]; W.x0[j + 1] = x[j + 1]; if (d < deep) { deep = d; k = j; } }
      W.near = deep < 0.03 + sp / 60; if (W.near) for (let i = 0; i < S.n; i++) { const j = 3 * i; g[j + 1] = (w.h(x[j] + e, x[j + 1]) - w.h(x[j] - e, x[j + 1])) / (2 * e); g[j + 2] = (w.h(x[j], x[j + 1] + e) - w.h(x[j], x[j + 1] - e)) / (2 * e); }
      const X = x[k] + q * u[0], Y = x[k + 1] + q * u[1], sx = (w.h(X + e, Y) - w.h(X - e, Y)) / (2 * e), sy = (w.h(X, Y + e) - w.h(X, Y - e)) / (2 * e), nz = 1 / Math.sqrt(1 + sx * sx + sy * sy), dn = -(u[2] - sx * u[0] - sy * u[1]) * nz; low = (deep - q * u[2] + q * (sx * u[0] + sy * u[1])) * nz; if (dn > 0 && low / dn < P.ahead) due = Math.max(due, dn); } else W.near = false; return due;
  }
  function advance(D, real) { // real s of the screen go by: the clock, then the steps that are due
    if (D.mode === 'still' || D.mode === 'home') { clock(D, real, 0); D.C.t += real * D.clock.s; return 0; } FBF.pilot.help(D, real * D.clock.s); let due = near(D); clock(D, real, due); D.acc += Math.min(0.05, real) * D.clock.s; const F = FBF.sheet, S = D.S; let k = 0; // The air is looked at 120 times a second in free flight, and every fourth step in a hit
    while (D.acc > 0) { const hot = D.W.near || D.W.nw > 0, w = S.om, wild = S.creased > 0 || w[0] * w[0] + w[1] * w[1] + w[2] * w[2] > 64, h = 1 / (hot ? P.hit : wild ? P.turn : P.rate), m = hot || wild ? 4 : 2, dt = m * h; if (hot && k > 0) near(D); D.acc -= dt; F.frame(S); let share = 1; if (D.mode === 'lift') { D.lift.t += dt; share = ease((D.lift.t / P.lift - 0.7) / 0.3); } FBF.dartair.blow(D.A, share); bend(D, dt); if (D.mode === 'lift') wind(D); if (D.mode === 'fly') FBF.dartcrew.step(D, D.C, dt); const c0 = S.creased, t0 = S.touch; for (let i = 0; i < m; i++) F.step(S, h, D.W); if (S.touch > t0) D.touched = true; if (S.creased > c0) { D.crisp++; D.clock.hold = P.linger; } D.t += dt; k += m; F.frame(S);
      const sp = Math.hypot(S.u[0], S.u[1], S.u[2]); if (D.mode === 'lift') { if (D.lift.t >= P.lift) { D.mode = 'fly'; D.from = [S.c[0], S.c[1]]; D.touched = false; } } else { D.flown = Math.hypot(S.c[0] - D.from[0], S.c[1] - D.from[1]); D.rest = sp < P.still ? D.rest + dt : 0; if (D.rest > P.stillFor && D.touched) { D.mode = 'still'; D.acc = 0; S.v.fill(0); D.C.stop = true; break; } } }
    return k;
  }
  function clock(D, real, due) { // time runs slower for a hit, and the change is smooth
    const C = D.clock, w = clamp((due - P.soft) / (P.hard - P.soft), 0, 1); C.hold = Math.max(0, C.hold - real); if (D.mode !== 'fly') { C.goal = P.pace; C.deep = 0; } else { C.deep = Math.max(C.hold > 0 || due > 0 ? C.deep || 0 : 0, w); C.goal = P.pace + (P.slow - P.pace) * C.deep; if (due > 0 && w > 0) C.hold = Math.max(C.hold, 0.12); } const om = C.goal < C.s ? P.wIn : P.wOut, n = 4, h = Math.min(0.1, real) / n; for (let i = 0; i < n; i++) { C.v += h * (om * om * (C.goal - C.s) - 2 * om * C.v); C.s += h * C.v; } C.s = clamp(C.s, 0.05, 1);
  }
  function crew(D) { return FBF.dartcrew.make(D); }
  function drag(D, id, px) { // the finger pulled the edge id ('L', 'R' or 'rud') by px: up for a wing, to the right for the tail. The angle that it asks for
    return id === 'rud' ? clamp(curve(px, P.rud) * gain(D), -P.rudMax, P.rudMax) : clamp(curve(px, P.tab) * gain(D), P.tabMin, P.tabMax);
  }
  return { P: P, make: make, lay: lay, advance: advance, drag: drag, turn: turn, carried: carried };
})();
