// The sound lab's scenes: they read data/lab.bin, run the clock, and give each frame the plane's shape for the picture and the state and the breaks for the sound. soundlab/page.js runs them on the
// screen and soundlab/check.js in node, so what is measured is what plays.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.scene = (function () {
  'use strict';
  const TY = { Float32Array: Float32Array, Uint16Array: Uint16Array, Uint8Array: Uint8Array, Int16Array: Int16Array };
  const FALL = 0.55, AFTER = 3, W_IN = 12, W_OUT = 3, TAU = 2 * Math.PI; // FALL: s of game time that the picture shows the plane fall before it meets the floor. AFTER: s of real time that the slow motion holds after the last of the hit's burst. W_IN, W_OUT: the game's own ease (proc/clock.js)
  function parse(buf) { // the unpacked file: its header, and each array by its number
    const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), pre = (4 + n + 7) & ~7, arr = (r) => new TY[r.t === 'Buffer' ? 'Uint8Array' : r.t](buf, pre + head.at[r.i], r.n);
    const Lb = { head: head, pos: arr(head.pos), crash: {}, fly: {}, forms: head.forms.map((f) => Object.assign({}, f, { st: arr(f.st), sq: arr(f.sq) })) };
    for (const k in head.crash) { const c = head.crash[k], w = c.nP * 3, b = arr(c.X), m = c.rows * w, X = new Int16Array(m); for (let q = 0, o = 0; q < w; q++) for (let r = 0; r < c.rows; r++, o++) { const z = b[o] | (b[m + o] << 8), d = (z >>> 1) ^ -(z & 1), p1 = r > 0 ? X[(r - 1) * w + q] : 0, p2 = r > 1 ? X[(r - 2) * w + q] : p1; X[r * w + q] = d + (r > 1 ? 2 * p1 - p2 : p1); } Lb.crash[k] = Object.assign({}, c, { t: arr(c.t), X: X, st: arr(c.st), L0: arr(c.L0), sq: arr(c.sq), ev: arr(c.ev), cu: arr(c.cu) }); }
    for (const k in head.fly) { const f = head.fly[k]; Lb.fly[k] = Object.assign({}, f, { idx: arr(f.idx), mean: arr(f.mean), U: arr(f.U), co: arr(f.co), cu: arr(f.cu) }); }
    return Lb;
  }
  // ---- the clock: game time runs at the scale between the time's two pips, as proc/clock.js has it. d: the slow motion's depth on its spring, goal: where it goes
  function clock() { return { t: 0, s: 1, d: 0, dv: 0, goal: 0 }; }
  const scaleAt = (P, d) => { const t = P.tHi, b = Math.min(P.tLo, t); return t * Math.pow(b / t, d); };
  function tick(C, P, dt) { const w = C.goal > C.d ? W_IN : W_OUT, ex = Math.exp(-w * dt), y = C.d - C.goal, q = (C.dv + w * y) * dt; C.d = C.goal + (y + q) * ex; C.dv = (C.dv - w * q) * ex; if (C.d < 0) { C.d = 0; C.dv = 0; } else if (C.d > 1) { C.d = 1; C.dv = 0; } const s = scaleAt(P, C.d); C.s += (s - C.s) * (1 - Math.exp(-dt / 0.05)); C.t += dt * C.s; return C.s; } // the scale follows a slider that jumps within a twentieth of a second, so neither the picture nor the sound jumps

  // ---- a crash's shape at the game time t: its points into out, the row and the way to the next
  function points(c, t, out) { let i = c.at || 0; const T = c.t, n = c.rows, w = c.nP * 3; if (i >= n - 1 || T[i] > t) i = 0; while (i < n - 2 && T[i + 1] <= t) i++; c.at = i; const a = t <= T[0] ? 0 : Math.min(1, (t - T[i]) / (T[i + 1] - T[i])), o = i * w, X = c.X, fall = t < 0 ? -t * c.V - 0.5 * 9.81 * t * t : 0; for (let q = 0; q < w; q++) out[q] = 1e-4 * (X[o + q] + a * (X[o + w + q] - X[o + q])); if (fall) for (let q = 2; q < w; q += 3) out[q] += fall; return i; } // before the floor the whole plane falls as it stands
  function burst(c) { if (c.end === undefined) { let n = 0, m = 0; for (let i = 0; i < c.ev.length; i += 5) if (c.ev[i + 1] <= 3) n++; c.end = 0; for (let i = 0; i < c.ev.length; i += 5) if (c.ev[i + 1] <= 3) { m++; if (m >= 0.94 * n) { c.end = c.ev[i]; break; } } } return c.end; } // the game time at which nearly all of the breaks are done
  function curve(a, w, rate, t, k, wrap) { const n = a.length / w; let x = t * rate; if (wrap) { x %= n; if (x < 0) x += n; } else if (x < 0) return 0; const i = Math.min(n - 1, Math.floor(x)), j = wrap ? (i + 1) % n : Math.min(n - 1, i + 1), f = x - i; return a[i * w + k] + (f > 1 ? 1 : f) * (a[j * w + k] - a[i * w + k]); }

  function make(Lb) { return { Lb: Lb, C: clock(), panel: 'crash', size: 'small', run: 0, free: 0, props: 1, slow: 0, t0: 0, hitAt: -1, q: { gate: { crash: 0, flight: 0, props: 0, river: 0 }, props: [], V: 0, creak: 0, ripple: 0, flowL: 0, flowR: 0, sheets: 0, mass: 0.0482 }, fresh: false,
    burn: 0, fire: false, night: false, cri: true, fro: true, attack: false, wave: 0, next: 0, dice: 7, eye: [0, -8, 2.2], right: [1, 0], birds: FLY.map(() => ({ on: false, t: 0, dur: 0, a: 0, call: 0, stay: false, x: 0, y: 0, z: 1 })), ev: [], wq: { gate: { birds: 0, fire: 0, night: 0 }, size: 0, fireNear: 1, near: 1, place: Array.from({ length: 8 }, () => [0, 8]) } }; } // burn: the Fire panel's size (0 a campfire, 0.5 one wing, 1 the plane); fire, night, attack: Everything's switches; birds: each kind's bird, where it flies and how long it has called; ev: the calls that begin (proc/wild.js); eye, right: the picture's camera // run: 1 while a crash runs, free: the game time of the flight's loop
  // ---- the birds, the fire and the night (proc/wild.js)
  const FLY = [[1.5, 1.2, 1.0], [1.7, 1.4, 0.6], [1.8, 1.4, 0.9], [1.5, 1.4, 0.6], [1.6, 1.5, 0.42], [0, 0, 0]]; // the merlin, the raven, the falcon, the starlings, the eagle and the crow: the circle that each one flies (m), its height (m) and how fast it goes round (1/s). The crow sits on the ground
  const dice = (Z) => { Z.dice = (Math.imul(Z.dice, 1664525) + 1013904223) | 0; return (Z.dice >>> 8) * 5.9604644775390625e-8; };
  function cry(Z, b, which, loud) { // the bird b makes its first or its second call, now
    const w = FBF.wild, q = w.BIRDS[b].calls[which], o = Z.birds[b]; if (!o.on) { o.on = true; o.a = TAU * dice(Z); } o.t = 0; o.call = which; o.dur = [[2.4, 0.9], [2.4, 1], [2, 3.2], [3.8, 2.6], [2.5, 2.4], [2, 1.7]][b][which]; Z.ev.push(Z.C.t, q.id, b, loud === undefined ? 1 : loud, dice(Z)); }
  function wild(Z, dt) { // a frame of them: who calls, where each one is, and what the sound is told
    const q = Z.wq, all = Z.panel === 'all', here = Z.panel === 'birds' || all, ds = dt * Z.C.s; Z.wave = Math.max(0, Z.wave - ds); if (here && (Z.wave > 0 || (all && Z.attack))) { Z.next -= ds; if (Z.next <= 0) { Z.next = 0.7 + 1.3 * dice(Z); const b = Math.floor(5 * dice(Z)); cry(Z, b, dice(Z) < 0.75 ? (b === 3 ? 1 : 0) : (b === 3 ? 0 : 1), 0.7 + 0.3 * dice(Z)); } } else Z.next = 0; // a wave: the attackers call by turns, mostly with their first call, and the starlings with their attack
    let up = 0; for (let b = 0; b < FLY.length; b++) { const o = Z.birds[b], f = FLY[b]; if (!o.on) continue; o.t += ds; if (!here || (o.t > o.dur + (o.stay ? 1e9 : 2.5))) { o.on = false; continue; } if (o.t < o.dur + 3) up = 1; o.a += ds * f[2]; if (f[0]) { o.x = f[0] * Math.cos(o.a); o.y = f[0] * 0.8 * Math.sin(o.a); o.z = f[1] + 0.35 * Math.sin(1.7 * o.a + b); } else { o.x = 0.3; o.y = -0.6; o.z = 0.3; } const dx = o.x - Z.eye[0], dy = o.y - Z.eye[1], dz = o.z - Z.eye[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), p = q.place[b]; p[0] = Math.max(-0.9, Math.min(0.9, 1.7 * (dx * Z.right[0] + dy * Z.right[1]) / Math.max(d, 0.5))); p[1] = d; }
    q.gate.birds = here && up ? 1 : 0; q.gate.fire = Z.panel === 'fire' || (all && Z.fire) ? 1 : 0; q.gate.night = Z.panel === 'night' || (all && Z.night) ? 1 : 0; q.size = all ? (Z.size === 'large' ? 1 : 0.6) : Z.burn; q.near = 1; return q; }
  function drop(Z, size) { Z.size = size; Z.run = 1; Z.C.t = -FALL; Z.C.goal = 0; Z.C.d = 0; Z.C.dv = 0; Z.hitAt = -1; Z.fresh = true; Z.Lb.crash[size].at = 0; } // a nose drop starts: the sound takes all of its breaks at once, by game time
  function goto(Z, panel) { for (const o of Z.birds) { o.on = false; o.stay = false; } Z.wave = 0; Z.ev.length = 0; Z.panel = panel; Z.run = 0; Z.slow = 0; Z.C.goal = 0; Z.C.t = 0; Z.fresh = true; }
  function step(Z, P, dt) { // one frame of dt s of real time: the clock, then the state for the sound (Z.q)
    const q = Z.q, C = Z.C, c = Z.Lb.crash[Z.size], all = Z.panel === 'all', fly = Z.Lb.fly[Z.size];
    if (Z.run) { const end = burst(c); if (C.t >= -0.01 && Z.hitAt < 0) { Z.hitAt = 0; C.goal = 1; } if (Z.hitAt >= 0 && C.t > end) { Z.hitAt += dt; if (Z.hitAt > AFTER) C.goal = Z.slow; } } else C.goal = Z.slow;
    tick(C, P, dt); const t = C.t; Z.free += dt * C.s; const crashOn = Z.run && (Z.panel === 'crash' || all) ? 1 : 0, dead = Z.run && t >= 0;
    q.gate.crash = crashOn; q.gate.flight = Z.panel === 'flight' || (all && !dead) ? 1 : 0; q.gate.props = (Z.panel === 'props' && Z.props > 0) || (all && !dead) ? 1 : 0; q.gate.river = Z.panel === 'river' || all ? 1 : 0;
    if (crashOn && c && dead) { const f = curve(c.cu, 4, 120, t, 3); q.flowL = curve(c.cu, 4, 120, t, 0) + 0.5 * f; q.flowR = curve(c.cu, 4, 120, t, 1) + 0.5 * f; q.sheets = curve(c.cu, 4, 120, t, 2); q.mass = c.M; } else { q.flowL = 0; q.flowR = 0; q.sheets = 0; if (c) q.mass = c.M; }
    if (fly) { const u = Z.free; q.V = curve(fly.cu, 6, 60, u, 0, true); q.creak = curve(fly.cu, 6, 60, u, 1, true); q.ripple = curve(fly.cu, 6, 60, u, 2, true); if (Z.run && t < 0) q.V = c.V; }
    const n = Z.panel === 'props' ? Z.props : Z.size === 'large' ? 5 : 1, fm = Z.Lb.forms[Math.max(0, n - 1)], on = q.gate.props && n > 0; q.props.length = 0; if (on) for (let i = 0; i < fm.props.length; i++) q.props.push([fm.level[0], fm.level[1], fm.blades, fm.pan[i], fm.level[2]]); // level flight's own speed and pull (proc/motor.js)
    if (Z.run && t > c.secs) { Z.run = 2; } return t;
  }
  return { parse: parse, make: make, drop: drop, goto: goto, step: step, wild: wild, cry: cry, points: points, burst: burst, curve: curve, scaleAt: scaleAt, FALL: FALL };
})();
