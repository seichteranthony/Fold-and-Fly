// The flight's touch controls (build 132; spec 9.3): a finger that lands near a trailing edge's strip takes that surface, and its travel on the screen is the surface's pull.
// Three surfaces fly the plane: a wing's trailing edge (the keeper mirrors a lone finger's pull across the balance point, so it rolls the plane: Tony's call 1A at build 131), the tail's
// (the elevator) and the fins' (the rudder). The finger pulls the near edge: from behind that is the trailing edge, and from the front the leading edge, so the same travel bends the strip the
// other way. The travel's direction on the screen is set when the finger takes the surface, so a control never reverses under a held finger. A released surface goes back to its trim.
// The module finds the strips on the screen from the newest summary (the balance point and the body frame's turn, while the air acts) and the newest frame's view. Each pull goes to the
// input log as a control (kind 3), at most one for each surface in a frame, so a replay bends the strips the same way.
// Build 141, the double tap (spec 9.3; Tony at build 132: "a double tap on the plane should cut that cell rank through the chord"): two taps on the plane's picture give a cut, an input of kind 5
// with the place of the cut's plane along the design's span. The plane lies between the two span stations around the tapped place, so it passes through no joint, and the step snaps
// every stick of the plane that crosses it (particle/frame.wgsl's cutS).
// Build 142: the touch reads the plane as it stands (proc/stands.js). After a cut a handle on a part that left takes no finger, a double tap finds only the plane's own joints, and both place the
// plane's rest places about its own rest middle, as the summary's balance point and body frame hold the plane (up to build 141 about the design's: 26 cm off after a cut in half).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.touch = (function () {
  'use strict';
  const FL = FBF.FLAP, TAP = FBF.TAP, D2R = Math.PI / 180, NP = 4; // NP: fingers at once
  function make(St, Sx) { // Sx: the plane as it stands (proc/stands.js), or none for the whole design. The handles: the middle of each flap spar, with its surface (0 the wing, 2 the tail,
    // 3 the fins) and its rib. Build 205: a wing's handle is its left half's or its right half's by the split of the wing that stands (down)
    const fl = St.flap, m = [], sf = [], rb = [], aft = [0, 0, 0], hr = [], ht = [];
    for (let f = 0; f < fl.n; f++) {
      const r = fl.root[f], t = fl.tip[f], g = fl.g[f];
      if (g < 2) for (let c = 0; c < 3; c++) aft[c] += St.pos[t * 4 + c] - St.pos[r * 4 + c]; // a wing's spars point aft
      for (let c = 0; c < 3; c++) m.push(0.5 * (St.pos[r * 4 + c] + St.pos[t * 4 + c]));
      sf.push(g); rb.push(fl.rib[f]); hr.push(r); ht.push(t);
    }
    const spar = new Map(), qa = [], qb = []; for (let f = 0; f < fl.n; f++) spar.set(fl.root[f] + ',' + fl.tip[f], f); // build 244: each strip's two spars (a free square's corners: a tip, its root, the other root, its tip), for the sign of a held surface (proc/grip.js)
    for (let q = 0; q < St.nQ; q++) { const c = [0, 1, 2, 3].map((e) => St.sq[q * 8 + e]), a = spar.get(c[1] + ',' + c[0]), b = spar.get(c[2] + ',' + c[3]); if (a !== undefined && b !== undefined) { qa.push(a); qb.push(b); } }
    const al = Math.hypot(aft[0], aft[1], aft[2]) || 1, xs = Float64Array.from(Array.from(new Set(Array.from({ length: St.n }, (_, i) => Math.round(St.pos[i * 4] * 1e6)))).sort((a, b) => a - b), (v) => v * 1e-6); // xs: the joints' stations along the span, for the cut's plane
    return { n: sf.length, m: Float64Array.from(m), sf: Int8Array.from(sf), rb: Int8Array.from(rb), St: St, aft: Float64Array.of(aft[0] / al, aft[1] / al, aft[2] / al), id: new Int32Array(NP).fill(-1), surf: new Int8Array(NP).fill(-1), x: new Float64Array(NP), y: new Float64Array(NP), t0: new Float64Array(NP), qa: Int32Array.from(qa), qb: Int32Array.from(qb), rs: 0, ux: new Float64Array(NP), uy: new Float64Array(NP), also: new Uint8Array(NP), x0: new Float64Array(NP), y0: new Float64Array(NP), dx: new Float64Array(NP), dy: new Float64Array(NP),
      pull: new Float64Array(4), held: new Uint8Array(4), dirty: new Uint8Array(4), best: new Float64Array(4), at: new Int32Array(4), w: new Float64Array(3), s: new Float64Array(3), o: -1, age: 0,
      P: St.pos, nj: St.n, xs: xs, tap: new Float64Array(8).fill(-1), hr: Int32Array.from(hr), ht: Int32Array.from(ht), Sx: Sx || null }; // hr, ht: each handle's spar's root and tip // P, nj: the joints' rest places about the balance point; tap: 0 the finger of the touch that may be a tap (-1: none), 1 its time (ms), 2-3 its place, 4 the time of the tap before (-1: none), 5-6 that tap's place
  }
  function turn(T, q, o, x, y, z) { // a design vector into the world by the body frame's turn q[o..] (x, y, z, w), into T.w
    const qx = q[o], qy = q[o + 1], qz = q[o + 2], qw = q[o + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    T.w[0] = x + qw * tx + qy * tz - qz * ty; T.w[1] = y + qw * ty + qz * tx - qx * tz; T.w[2] = z + qw * tz + qx * ty - qy * tx;
  }
  function screen(T, vp, x, y, z, W, H) { // a place in the world on the screen (CSS pixels) into T.s; T.s[2]: its depth, 0 or less behind the eye
    const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; T.s[2] = cw;
    if (cw <= 1e-6) return;
    T.s[0] = (0.5 + 0.5 * (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / cw) * W; T.s[1] = (0.5 - 0.5 * (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / cw) * H;
  }
  function seen(T, ring, fn) { // the summary that the newest frame showed, into T.o (its offset in the ring, -1: none), and its age then into T.age (s): the frame shows the plane at that summary's place
    // advanced by its age (proc/nav.js, build 139), so a touch finds the plane there too (build 141: up to it, a touch read the newest summary at its own place, up to 3 pixels to a side in a cruise). With no
    // frame's numbers (fn), the newest summary at its own place
    const s = fn ? fn[FBF.FN.seen] : ring.newest; T.o = s >= 0 && FBF.ring.has(ring, s) ? FBF.ring.at(ring, s) : ring.newest >= 0 ? FBF.ring.at(ring, ring.newest) : -1; T.age = fn && s >= 0 && FBF.ring.has(ring, s) ? fn[FBF.FN.follow] * fn[FBF.FN.age] : 0;
  }
  function down(T, pid, x, y, W, H, vp, eye, ring, fn, t) { // a finger lands at (x, y) on a screen of W by H: true when it takes a surface. fn: the frame's numbers (main.js's G.fn), or none; t: the page's time (s)
    let p = -1; for (let i = 0; i < NP; i++) if (T.id[i] < 0) { p = i; break; }
    if (p < 0) return false;
    T.id[p] = pid; T.surf[p] = -1; T.x[p] = x; T.y[p] = y; T.t0[p] = t || 0; return take(T, p, x, y, W, H, vp, eye, ring, fn); // build 244: a finger that takes nothing stays known until it lifts, so the page shows that it is felt (proc/grip.js), and it takes the first strip that it comes near
  }
  const surfOf = (T, i) => (T.sf[i] ? T.sf[i] : T.rb[i] < T.rs ? 0 : T.rb[i] > T.rs ? 1 : -1); // the surface of handle i (-1: the wing's spar at the split, which belongs to neither half)
  function take(T, p, x, y, W, H, vp, eye, ring, fn) { // finger p, at (x, y), takes the nearest free surface within its reach, if there is one
    seen(T, ring, fn); if (T.o < 0) return false;
    const o = T.o, f = ring.f, q = o + 20, Sx = T.Sx, ax = T.age * f[o + 4], ay = T.age * f[o + 5], az = T.age * f[o + 6], cx = Sx ? Sx.c[0] : 0, cy = Sx ? Sx.c[1] : 0, cz = Sx ? Sx.c[2] : 0; // c: the plane's rest middle
    if (f[q] === 0 && f[q + 1] === 0 && f[q + 2] === 0 && f[q + 3] === 0) return false; // no body frame: the air does not act
    T.best.fill(Infinity); T.rs = Sx ? Math.round(FBF.grown.split(T.St, Sx.on)) : 0;
    for (let i = 0; i < T.n; i++) { // each surface's nearest handle on the screen
      const s = surfOf(T, i); if (s < 0 || T.held[s]) continue; // (the spar at the split belongs to neither half. A held surface keeps the handle that its finger took)
      if (Sx && !(Sx.on[T.hr[i]] && Sx.on[T.ht[i]])) continue; // a handle on a part that left is not where the plane's picture puts it
      turn(T, f, q, T.m[i * 3] - cx, T.m[i * 3 + 1] - cy, T.m[i * 3 + 2] - cz); screen(T, vp, f[o + 1] + ax + T.w[0], f[o + 2] + ay + T.w[1], f[o + 3] + az + T.w[2], W, H);
      if (T.s[2] <= 1e-6) continue;
      const d = (T.s[0] - x) * (T.s[0] - x) + (T.s[1] - y) * (T.s[1] - y);
      if (d < T.best[s]) { T.best[s] = d; T.at[s] = i; }
    }
    const R = FL.reach * Math.min(W, H); let s = -1;
    for (let i = 0; i < 4; i++) if (!T.held[i] && T.best[i] <= R * R && (s < 0 || T.best[i] < T.best[s])) s = i; // the nearest free surface in reach
    if (s < 0) return false;
    const i = T.at[s]; turn(T, f, q, T.m[i * 3] - cx, T.m[i * 3 + 1] - cy, T.m[i * 3 + 2] - cz);
    const px = f[o + 1] + ax + T.w[0], py = f[o + 2] + ay + T.w[1], pz = f[o + 3] + az + T.w[2];
    screen(T, vp, px, py, pz, W, H); const sx = T.s[0], sy = T.s[1];
    if (s < 3) turn(T, f, q, 0, 0, -1); else turn(T, f, q, -1, 0, 0); // where a positive angle takes the trailing edge: down, or toward -x on a fin
    screen(T, vp, px + 0.1 * T.w[0], py + 0.1 * T.w[1], pz + 0.1 * T.w[2], W, H);
    let dx = T.s[0] - sx, dy = T.s[1] - sy; const dl = Math.hypot(dx, dy);
    if (T.s[2] <= 1e-6 || dl < 1e-3 * Math.min(W, H)) { dx = s < 3 ? 0 : -1; dy = s < 3 ? 1 : 0; } else { dx /= dl; dy /= dl; } // seen along that direction: down the screen, or to its left
    let ux = 0, uy = 1; if (s === 3) { turn(T, f, q, 0, 0, -1); screen(T, vp, px + 0.1 * T.w[0], py + 0.1 * T.w[1], pz + 0.1 * T.w[2], W, H); const ex = T.s[0] - sx, ey = T.s[1] - sy, l = Math.hypot(ex, ey); if (T.s[2] > 1e-6 && l >= 1e-3 * Math.min(W, H)) { ux = ex / l; uy = ey / l; } } // build 244: a finger on a fin has the tail's way too (move)
    turn(T, f, q, T.aft[0], T.aft[1], T.aft[2]);
    if (T.w[0] * (px - eye[0]) + T.w[1] * (py - eye[1]) + T.w[2] * (pz - eye[2]) > 0) { dx = -dx; dy = -dy; ux = -ux; uy = -uy; } // seen from the front, the finger has the leading edge
    T.ux[p] = ux; T.uy[p] = uy; T.also[p] = 0;
    T.surf[p] = s; T.x0[p] = x; T.y0[p] = y; T.dx[p] = dx; T.dy[p] = dy; T.held[s] = 1; T.pull[s] = 0; T.dirty[s] = 1;
    return true;
  }
  function slot(T, pid) { for (let i = 0; i < NP; i++) if (T.id[i] === pid) return i; return -1; }
  function move(T, pid, x, y, W, H, vp, eye, ring, fn) { // a finger moves: its surface's pull from its travel along the pull's direction, the full angle at FLAP.drag of the screen's short side. The angle grows with the
    // square of the travel, so a short pull bends the strip a little (the tail's strips stall the big daddy at 3 degrees)
    // Build 244: a finger that holds nothing yet takes the first strip that it comes near (vp to fn as in down; build 94: "A touch takes the first surface it crosses")
    const p = slot(T, pid); if (p < 0) return; T.x[p] = x; T.y[p] = y;
    if (T.surf[p] < 0) { if (vp) take(T, p, x, y, W, H, vp, eye, ring, fn); return; }
    const s = T.surf[p], full = FL.drag * Math.min(W, H), mx = x - T.x0[p], my = y - T.y0[p]; set(T, s, (mx * T.dx[p] + my * T.dy[p]) / full);
    if (s === 3) { // build 244 (build 94: "a finger on the rudder also takes the elevators when it moves far enough up or down"): the fin's edge stands in front of the tail's middle, and until build 243 a pull up or down on it did nothing
      const u = (mx * T.ux[p] + my * T.uy[p]) / full, far = Math.max(0, Math.abs(u) - FL.far) * Math.sign(u); if (far !== 0 && !T.also[p] && !T.held[2]) { T.also[p] = 1; T.held[2] = 1; T.dirty[2] = 1; } if (T.also[p]) set(T, 2, far); }
  }
  function set(T, s, t) { const c = Math.max(-1, Math.min(1, t)), a = FL.limit * D2R * c * Math.abs(c); if (a !== T.pull[s]) { T.pull[s] = a; T.dirty[s] = 1; } } // surface s's pull for a travel of t times the full one
  function up(T, pid) { const p = slot(T, pid); if (p < 0) return; const s = T.surf[p]; if (s >= 0) free(T, s); if (T.also[p]) free(T, 2); T.also[p] = 0; T.id[p] = -1; T.surf[p] = -1; }
  function free(T, s) { T.held[s] = 0; T.pull[s] = 0; T.dirty[s] = 1; } // a finger lifts: its surface goes back to its trim
  function tapDown(T, pid, x, y, t) { T.tap[0] = pid; T.tap[1] = t; T.tap[2] = x; T.tap[3] = y; } // a touch lands: it may be a tap
  function tapMove(T, pid, x, y, W, H) { if (pid === T.tap[0] && Math.hypot(x - T.tap[2], y - T.tap[3]) > TAP.travel * Math.min(W, H)) { T.tap[0] = -1; T.tap[4] = -1; } } // it moved too far: no tap, and it forgets the tap before it
  function tapUp(T, pid, t, W, H) { // a touch lifts at t ms (Infinity: a cancel): true when it is a double tap's second tap (its place stays in T.tap[2..3])
    if (pid !== T.tap[0]) return false;
    T.tap[0] = -1;
    if (t - T.tap[1] > TAP.hold * 1000) { T.tap[4] = -1; return false; } // held too long: no tap
    if (T.tap[4] >= 0 && T.tap[1] - T.tap[4] <= TAP.gap * 1000 && Math.hypot(T.tap[2] - T.tap[5], T.tap[3] - T.tap[6]) <= TAP.near * Math.min(W, H)) { T.tap[4] = -1; return true; }
    T.tap[4] = t; T.tap[5] = T.tap[2]; T.tap[6] = T.tap[3]; return false; // a first tap
  }
  function cutPlace(T, x, y, W, H, vp, ring, fn) { // the cut's plane for a double tap at (x, y): its place along the design's span (m), or NaN when the tap is off the plane. The plane's joint that shows
    // nearest the tap gives the station, and the tap's side of that joint gives the gap: the plane lies halfway to the next station on that side. fn: the frame's numbers, or none (as down)
    seen(T, ring, fn); if (T.o < 0) return NaN;
    const o = T.o, f = ring.f, q = o + 20, P = T.P, xs = T.xs, Sx = T.Sx, ax = T.age * f[o + 4], ay = T.age * f[o + 5], az = T.age * f[o + 6], cx = Sx ? Sx.c[0] : 0, cy = Sx ? Sx.c[1] : 0, cz = Sx ? Sx.c[2] : 0; // c: the plane's rest middle
    if (f[q] === 0 && f[q + 1] === 0 && f[q + 2] === 0 && f[q + 3] === 0) return NaN; // no body frame: the air does not act
    let best = Infinity, bi = -1;
    for (let i = 0; i < T.nj; i++) { if (Sx && !Sx.on[i]) continue; turn(T, f, q, P[i * 4] - cx, P[i * 4 + 1] - cy, P[i * 4 + 2] - cz); screen(T, vp, f[o + 1] + ax + T.w[0], f[o + 2] + ay + T.w[1], f[o + 3] + az + T.w[2], W, H); if (T.s[2] <= 1e-6) continue; const d = (T.s[0] - x) * (T.s[0] - x) + (T.s[1] - y) * (T.s[1] - y); if (d < best) { best = d; bi = i; } }
    const R = TAP.reach * Math.min(W, H); if (bi < 0 || best > R * R) return NaN;
    const xj = P[bi * 4]; let k = 0; while (k + 1 < xs.length && xs[k + 1] <= xj + 5e-7) k++; // the joint's station
    const px = P[bi * 4], py = P[bi * 4 + 1], pz = P[bi * 4 + 2], side = (dx) => { turn(T, f, q, px + dx - cx, py - cy, pz - cz); screen(T, vp, f[o + 1] + ax + T.w[0], f[o + 2] + ay + T.w[1], f[o + 3] + az + T.w[2], W, H); return (T.s[0] - x) * (T.s[0] - x) + (T.s[1] - y) * (T.s[1] - y); };
    const up = k + 1 < xs.length && (k === 0 || side(0.5 * (xs[k + 1] - xs[k])) <= side(-0.5 * (xs[k] - xs[k - 1]))); // toward +x, where the tap lies nearer that way (or no station lies the other way)
    return up ? 0.5 * (xs[k] + xs[k + 1]) : 0.5 * (xs[k - 1] + xs[k]);
  }
  function flush(T, I, fn, live) { // once a frame, before its steps (the frame's time at fn[FN.now]): each changed pull into the input log. live: the air acts; with no air every finger lets go, and the keeper's pulls are none already
    if (!live) { T.id.fill(-1); T.surf.fill(-1); T.also.fill(0); T.held.fill(0); T.pull.fill(0); T.dirty.fill(0); return; }
    for (let s = 0; s < 4; s++) if (T.dirty[s]) { FBF.inputs.pushFrom(I, 3, s, T.pull, s, T.held[s], fn); T.dirty[s] = 0; }
  }
  return { NP: NP, make: make, down: down, surfOf: surfOf, move: move, up: up, flush: flush, screen: screen, turn: turn, seen: seen, tapDown: tapDown, tapMove: tapMove, tapUp: tapUp, cutPlace: cutPlace };
})();
