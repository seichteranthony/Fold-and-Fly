// The crash camera (spec 9.5). Build 181 was a mass on a pole with inertia; build 182 is a drone path that each crash plans from its own numbers. Tony after build 181 (2026-12-17, 03:34):
// "Good first draft on the camera. It should smoothly swoop and look toward action as it passes. It went below the ground. It went too far back (yes I said keep stuff in frame. That's more if we've
// effectively stopped. The rota triggers too easy. Cinematic like a game trailer. A smooth spline with camera turns looking where the damage will be, before swinging around to rest. Like a drone
// camera video." His brief of 01:40 stands: the pole from the balance point, the zoom as the pole's length, the orbit's middle "a point above/below the center of gravity that will yield a view of
// the destruction", "hit left start left because the nose will go left", one orbit, then "Behind its motion"; and the props' cut from full swings it too, with no zoom.
// - The rest: the following cam (behind the course, SIDE to the left, DOWN above, at its fitted distance), held by critically damped springs in real time, the heading softer under SLOW m/s. It runs
//   all the time, in a crash too: the eye is the rest plus the move's offsets, so a crash ends on the rest as it stands then, behind the motion, with the rest's own speed. Once the plane has stopped
//   and no move runs, the rest also keeps the debris (summary word 31) in view, out to S.zout of its distance at the most (build 197: 2, from 3).
// - A move: a crash (proc/slowmo.js's new crash, with its depth d) or the props' cut from full. A crash of depth ORB or more, and the props' cut, orbit: the eye goes once round the focus over S.fly
//   of real time. A crash's orbit first wobbles WOB toward the hit's side, the inside of the turn ("hit left start left"), and then sweeps round the way the plane turns (01:40: "sweep the action on
//   the direction of the rotation", "swing left to right"): a hit on the left stops the left wing, the nose goes left, and the eye goes out left, then round by the right, the nose and the left. The
//   props' cut sweeps the way the plane turns with no wobble. A lighter crash swoops: the eye swings out toward the hit's side, up to SWOOP at ORB, and back. Each offset runs on smootherstep or on a sin^2 bump, so the eye's speed and its change start and end at the rest's own. Over the move the pole shortens toward ZOOM of its length (by
//   the depth) and the eye dips toward a level look (LOW where the hit is on the ground, the nosedive's look along the impact; DIP under level at a wood hit), at the move's middle.
// - The look: the point the eye looks at eases toward where the damage will be (the newest hit's place, led by the plane's motion over LEAD of game time), weighted up early in the move and down
//   toward its end, on a critically damped spring. The orbit's middle eases FOCUS of the way toward the hit. Build 208: both leave the hit's place as the plane flies on from it.
// - Never under the ground (the eye EYE over it), never inside the plane's reach (CLEAR past it, from the focus).
// Build 197 (Tony, 2026-12-18, 07:45: "The camera plane overall needs to rotate about the COG slightly higher, and the slow mo fly by should be twice as long. Add a slider for impact time. The max zoom
// out is just twice as far from center. Add a min max silder for the camera in out travel extents"; his answers: the pivot above the COG and the eye at 22.5 degrees, both, and the impact time's
// slider with the slow motion and the fly-by at its two ends):
// - The pivot: the eye goes round, and looks at, a point PIV of the rest distance over the balance point, at rest and in every move (the focus, the look and the reach's rule).
// - The fly-by: an orbit takes S.fly of real time (the options' impact time's high end: FLY, twice build 196's 7 s), and a swoop the same shares of it as before (2.5 s and 2 s at ORB, of 7).
// - The camera's in and out (the options' two pips S.zin and S.zout, shares of the rest distance): a move's zoom comes in to S.zin at full depth (build 182's ZOOM), the debris' view goes out
//   to S.zout at the most (ZOUT: twice, from 3 times), and the pole never goes outside them. The plane's reach still keeps the eye out of the plane.
// Build 224 (Tony, 2026-12-24, 17:12: "The camera must take better care to not go behind the ground."): up to build 223 the rig knew the ground's height under the plane alone, so on a slope the eye went into the hillside or behind it. Now it takes the ground's height along the whole
//   line from the plane to the eye (over), and the eye climbs until that line lies free. It climbs early and softly: a spring (W_UP) holds SOFT over the ground, for the place where the plane is and for the places where it flies in the next moments (SOON). EYE over the ground stays the hard limit.
// Build 241 (Tony, 2026-12-25, 17:29: "View never jumps. View frame should have a 60s fade when disturbed inward, but only 1s when spreading outward."): fade is that rule, for each size of the view: a side of the frame round the plane (proc/nav.js), the plane's reach that
//   the eye keeps out of, and what the pole takes past the plane's own frame (the debris, the crane). A size that grows is there within OUT s, and one that shrinks within IN s. Up to build 240 the pole took a new frame at once: its limits were shares of the plane's own fit, and with the far pip under the rest (S.zout 0.96, Tony's own) the limit always held. So a wing that came off, or
//   a part that joined again, moved the eye by up to a third of its distance from one picture to the next.
// The woods (Tony, 2026-12-26, on the view that passes through trunks: "1. Then 3.", the camera first): the pole turns round the balance point until no trunk stands on the line from the plane to the eye (around). It climbs over the ground and goes round a trunk, as no climb gets over one. A trunk that passes the line pushes the eye along on a spring. When the
//   eye must change sides (an orbit past a trunk, a hard turn round one), it swings across the trunk once and quickly. A world with no woods has none of it
// Build 214, the crane's view: while the spider has a crane by the plane, the eye steps back until the plane and the whole crane are in view, and it looks at the middle between them (scene). It stands on the side away from the mast, up the valley of it, so the plane is in front of the crane and the take-off's way lies ahead. A crash's move that still runs ends there
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.rig = (function () {
  'use strict';
  const RATE = 0.1; // s over which the course's own turn counts (ahead). Claude's number
  const W_AZ = 2, W_EL = 3, W_LOOK = 4, W_F = 3; // Claude's play-feel numbers, rad/s of real time: the rest springs (heading, height; the pole's is fade's since build 241), the look's and the orbit middle's springs
  const ORB = 0.5, SWOOP = 1.2, WOB = 0.4, U0 = 0.2, SW0 = 2.5 / 7, SW1 = 2 / 7, ZOOM = 0.35, FOCUS = 0.5, LOW = 4 * Math.PI / 180, DIP = 6 * Math.PI / 180, LEAD = 0.05, CLEAR = 0.12, EYE = 0.08, CUTOFF = 0.3; // Claude's: the
  // depth that orbits, a swoop's largest swing (rad), an orbit's wobble (rad) and the share of its time at the wobble's peak (the sweep starts there), the least swoop's time and its rise to ORB as
  // shares of an orbit's (build 182's 2.5 s and 2 s of 7), the zoom at full depth (the near pip's start), the middle's share of the way to the hit, the ground
  // hit's look and the wood hit's dip, s of game time ahead, m past the plane's reach, m over the ground, the props' cut (the pull's share left)
  const SEE = 16, SOFT = 0.2, W_UP = 6, SOON = [0, 0.4, 0.8]; // build 224 (Claude's numbers): the points of the line to the eye that are looked at; how far over the ground the spring holds the eye, as a share of the pole; its rad/s of real time; s of game time ahead
  const ASIDE = 0.4, STAY = 0.2, FAR = 2.2, LEAP = 0.15, W_BY = 8, W_GO = 5; // the woods (Claude's numbers): m from the bark at which the line passes, at the eye; the side on which the eye goes round now counts as so much nearer; the most that it goes round (rad); a goal that moves by more in one picture (rad) is another side; the springs' rad/s of real time, for a trunk that pushes and for a change of sides
  const HOMEWARD = 1.2, ROUND = 0.6; // build 326 (Claude's numbers): a plane that brushed something and flies on (proc/slowmo.js) takes the crash's move back: within so many s of real time, and so many more for each rad that the eye had gone round
  const FLY = 40, ZOUT = 0.96, PIV = 0.05; // the starts of the options' pips (build 217, Tony's own values; with ZOOM 0.35 the nearest. Builds 197 to 216: 14 s, 2 and 0.45): an orbit's real s and the farthest view. And Claude's pivot over the balance point (a share of the rest distance: "slightly higher")
  const S = { zin: ZOOM, zout: ZOUT, fly: FLY }; // build 197: the options set them (proc/opts.js)
  const OUT = 1, IN = 60, SETTLE = 5.834, W_OUT = SETTLE / OUT, W_IN = SETTLE / IN; // build 241, Tony's: s of real time in which a size of the view's frame grows, and in which it shrinks. SETTLE: a critically damped spring of the rate w stands within 2% of its goal after SETTLE / w
  function fade(o, i, g, dt) { // the size o[i] with its speed o[i + 1] over dt toward g, by Tony's rule. No step of it in either way: a goal that falls under a size that still grows lets it come to its stop first
    if (!(dt > 0)) return; const x = o[i], v = o[i + 1];
    if (g < x && v > 0) { const ex = Math.exp(-W_OUT * dt), u = v * ex; o[i] = x + v * (1 - ex) / W_OUT; o[i + 1] = u < 1e-5 ? 0 : u; return; }
    const w = g >= x ? W_OUT : W_IN, ex = Math.exp(-w * dt), y = x - g, t = (v + w * y) * dt; o[i] = g + (y + t) * ex; o[i + 1] = (v - w * t) * ex;
  }
  const R = { on: 0, az: 0, el: 0, L: 0, gaz: 0, gazv: 0, gel: 0, gelv: 0, gL: 0, sz: new Float64Array(4), // sz (build 241): what the pole takes past the plane's own frame (m) and its speed, and the plane's reach (m) and its speed
    dAz: 0, dEl: 0, dL: 0, ex: 0, ev: 0, lk: new Float64Array(3), lkv: new Float64Array(3), fo: new Float64Array(3), fov: new Float64Array(3),
    up: 0, upv: 0, ap: new Float64Array(3), apOn: 0, // up (build 224): how much higher the eye looks from than its rest, for the ground (rad)
    k: 0, goal: 0, was: 0, rate: 0, // for ahead: the heading's spring (rad/s) and where it pulls to, the course of the picture before and how fast it turns (rad/s of real time)
    by: 0, byv: 0, go: 0, lp: 0, lpv: 0, // by: how far the eye goes round for a trunk (rad), go: its goal, lp: what is left of a change of sides
    apGround: 0, seen: -1, crashes: 0, pull: 0, pullHi: 0, pullMax: 0,
    mv: { on: 0, hit: 0, out: 0, back: 0, lw: 0, t: 0, T: 1, s: -1, r: 1, d: 0, orbit: 0, A: 0, W: 0, z: 0, e: 0, look: 0, d0: 0, e0: 0, l0: 0 } }; // g*: the rest (az, el, L, and their speeds); d*: the move's offsets from it; ap: the newest hit's place
  // mv: the move (t, T: real s; s: its first way, toward the hit's side; r: an orbit's way round; W: its wobble; d: its depth; orbit: 1 for a whole turn; A: a swoop's swing; z: its zoom's share; e: its dip; look: its look's share; d0, e0, l0: the offsets at its start)
  const H = { az: 0, el: 0, on: false, x: 0, y: 0, back: false }, TURN = 1.6, TIP = 1.0, STILL = 0.15, HOME = 0.6, OFF = 10 * Math.PI / 180, SPIN = 0.4, UP = [-14 * Math.PI / 180, 80 * Math.PI / 180]; // the hand (Tony, 2026-11: "a ball globe looking map thing that you can drag and rotate as an additional rotation control joystic for smooth pans"; render/dials.js's ball), with build 94's numbers: how far the finger turned the view round and up (rad), the finger on the ball (x, y: -1 to 1 from its middle), and whether the view glides back. TURN and TIP: rad/s with the finger at the edge, STILL: the share round the middle where nothing turns, HOME: s in which it glides back, OFF and SPIN: the bank (rad) and the view's own turn (rad/s) from which it does. UP: how low and how high the eye may look from (rad)
  function hand(on, x, y) { H.on = on; H.x = x; H.y = y; if (on) H.back = false; }
  const dz = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - STILL) / (1 - STILL);
  function turned(dt, f, o, M) { // the finger turns the view like a stick: the farther from the middle, the faster. It stays as it was left, and glides back once the plane banks, turns or crashes (build 94: "off trim, off course")
    if (H.on) { H.az -= TURN * dz(H.x) * dt; H.az -= 2 * Math.PI * Math.round(H.az / (2 * Math.PI)); H.el = Math.max(UP[0] - R.gel, Math.min(UP[1] - R.gel, H.el - TIP * dz(H.y) * dt)); return; }
    if (H.az === 0 && H.el === 0) return; if (M.on || Math.abs(R.gazv) > SPIN || Math.abs(2 * (f[o + 20] * f[o + 22] - f[o + 23] * f[o + 21])) > Math.sin(OFF)) H.back = true; if (H.back) { const k = Math.exp(-dt / HOME); H.az *= k; H.el *= k; if (Math.abs(H.az) + Math.abs(H.el) < 0.003) { H.az = 0; H.el = 0; H.back = false; } }
  }
  const Z = { on: 0, x: 0, y: 0, h: 0, w: 0, az: 0, s: 0, sv: 0, o: new Float64Array(3) }, W_Z = 2, LOWER = 0.135, TALL = 1.8; // LOWER: the eye looks this share of its distance over the plane, so the plane stands in the lower half of the view and still over the counters; TALL: its distance in the crane's height, at the least. build 214: the crane's view: on, the middle of what it holds (x and y: m, in the world), the crane's height, half the width of it all (m), the eye's heading; s: its share as it comes and goes (0 to 1), and o the way from the plane to that middle. W_Z: rad/s of real time
  function scene(on, x, y, h, w, az) { if (!on) { Z.on = 0; return; } if (Z.on !== 1) { Z.on = 1; if (R.mv.on) { R.gaz += R.dAz; R.gel += R.dEl; R.sz[0] += R.L - R.gL; R.gazv = 0; R.gelv = 0; R.sz[1] = 0; R.dAz = 0; R.dEl = 0; R.dL = 0; R.mv.on = 0; } } Z.x = x; Z.y = y; Z.h = h; Z.w = w; Z.az = az; }
  function over(hz, ground, x, y, z, L, el, m) { // build 224: the least height angle of the pole (rad), from el up, at which the line from the point (x, y, z) to the eye at the pole's end lies free over the ground: by m at the eye, and by less in proportion nearer to the plane. hz: the ground's height at a place (none: ground everywhere)
    const ca = Math.cos(R.az), sa = Math.sin(R.az); let need = el;
    for (let i = 1; i < SEE; i++) { const q = i / SEE, r = q * L, t = Math.atan2((hz ? hz(x + r * ca, y + r * sa) : ground) + q * m - z, r); if (t > need) need = Math.max(need, Math.min(t, Math.acos(q))); } // the line passes over this point's ground, or the eye stands nearer than the point
    for (let i = 0; i < 4; i++) { const r = L * Math.cos(need), t = Math.atan2((hz ? hz(x + r * ca, y + r * sa) : ground) + m - z, r); if (!(t > need)) break; need = t; } // and the eye's own place
    return Math.min(need, 1.45);
  }
  const POST = new Float64Array(3 * 48), ARC = new Float64Array(2 * 48);
  function around(wood, x, y, z, L, el, az, was) { // how far the pole must turn from the heading az (rad) until the line from the point (x, y, z) to the eye passes every trunk: by ASIDE at the eye, and by less in proportion nearer to the plane. 0 where it does so already, and where only a turn past FAR would help. was: how far it goes round now
    const H = L * Math.cos(el), n = wood.trunks(x, y, z, Math.tan(el), H + 1, POST); let m = 0;
    for (let i = 0; i < n; i++) { const dx = POST[3 * i] - x, dy = POST[3 * i + 1] - y, d = Math.max(1e-3, Math.sqrt(dx * dx + dy * dy)), r = POST[3 * i + 2] + ASIDE * Math.min(1, d / H); if (d >= H + r) continue; // it stands past the eye
      const w = r >= d ? 0.5 * Math.PI : d * d - r * r <= H * H ? Math.asin(r / d) : Math.acos((d * d + H * H - r * r) / (2 * d * H)), b = wrap(Math.atan2(dy, dx) - az); ARC[2 * m] = b - w; ARC[2 * m + 1] = b + w; m++; } // the headings that this trunk closes
    let lo = 0, hi = 0; for (let more = true; more;) { more = false; for (let i = 0; i < m; i++) { const a = ARC[2 * i], b = ARC[2 * i + 1]; if (a < lo && b >= lo) { lo = a; more = true; } if (b > hi && a <= hi) { hi = b; more = true; } } } // the closed headings round this one, with those of every trunk that reaches into them
    if (lo === 0 || hi === 0) return 0; const l = -lo * (was < 0 ? STAY : 1), h = hi * (was > 0 ? STAY : 1); return Math.min(-lo, hi) > FAR ? 0 : l < h ? lo : hi;
  }
  function aside(wood, x, y, z, vel, cut, dt) { // the turn round the trunks for this picture, into R.by: for where the plane is, and for where it is once the spring has gone its way
    const t = 2 / W_BY, el = R.el + R.up, now = around(wood, x, y, z, R.L, el, R.az, R.go), then = around(wood, x + t * vel[0], y + t * vel[1], z + t * vel[2], R.L, el, R.az + t * R.gazv, R.go), g = now * then < 0 || Math.abs(now) > Math.abs(then) ? now : then, d = g - R.go; R.go = g;
    if (cut) { R.by = g; R.byv = 0; R.lp = 0; R.lpv = 0; return; } if (!(dt > 0)) return;
    if (Math.abs(d) > LEAP) R.lp -= d; ease(R.lp, R.lpv, 0, W_GO, dt); R.lp = R.ex; R.lpv = R.ev; ease(R.by, R.byv, g + R.lp, W_BY, dt); R.by = R.ex; R.byv = R.ev; // another side: the goal's leap goes into lp, which fades, so the eye starts and stops softly
  }
  let from = null; // where the view stood when the flight was saved: its version, the heading and the height of the rest with the move's own (rad), what the pole takes past the plane's frame (m), and how far the finger had turned it (rad)
  const keep = () => Float64Array.of(1, R.gaz + R.dAz, R.gel + R.dEl, R.sz[0] + R.dL, H.az, H.el).buffer; // it goes into the store with the flight (proc/main.js's save)
  function take(buf) { const w = buf && buf.byteLength === 48 ? new Float64Array(buf) : null; from = w && w[0] === 1 && w.every((v) => Math.abs(v) < 1e3) ? w : null; } // a flight that goes on has its view where it was: the next cut starts from there, and the springs take it on. (Up to build 394 it began behind the course, and a plane at rest has none, so the view stood on another side)
  function reset() { from = null; H.az = 0; H.el = 0; H.on = false; H.back = false; R.by = 0; R.byv = 0; R.go = 0; R.lp = 0; R.lpv = 0; R.up = 0; R.upv = 0; Z.on = 0; Z.s = 0; Z.sv = 0; Z.o.fill(0); R.on = 0; R.seen = -1; R.mv.on = 0; R.apOn = 0; R.dAz = 0; R.dEl = 0; R.dL = 0; R.lk.fill(0); R.lkv.fill(0); R.fo.fill(0); R.fov.fill(0); R.pull = 0; R.pullHi = 0; R.pullMax = 0; }
  function wrap(x) { return x - 2 * Math.PI * Math.round(x / (2 * Math.PI)); }
  const S5 = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (6 * u - 15) + 10); // smootherstep: no jump in speed or in its change at either end
  const BUMP = (u) => { const s = Math.sin(Math.PI * (u < 0 ? 0 : u > 1 ? 1 : u)); return s * s; }; // out and back: 0 with no speed at either end, 1 at the middle
  function actions(ring, ground) { // the summaries since the frame before: a hit's slot gives the action's place
    const f = ring.f, u = ring.u, stop = FBF.PHYS.course.stopSpeed; let s0 = R.seen < 0 ? ring.newest : R.seen + 1;
    if (ring.newest - s0 > 200) s0 = ring.newest - 200;
    for (let s = s0; s <= ring.newest; s++) { if (!FBF.ring.has(ring, s)) continue; const o = FBF.ring.at(ring, s);
      if (u[o + 25] !== 0xFFFFFFFF && f[o + 26] > stop && !(u[o + 14] & FBF.LAYOUT.flag.hold)) { R.ap[0] = f[o + 28]; R.ap[1] = f[o + 29]; R.ap[2] = f[o + 30]; R.apOn = 1; R.apGround = Math.abs(f[o + 30] - ground) < 0.03 ? 1 : 0; } }
    R.seen = ring.newest;
  }
  function ease(x, v, g, w, dt) { const ex = Math.exp(-w * dt), y = x - g, t = (v + w * y) * dt; R.ex = g + (y + t) * ex; R.ev = (v - w * t) * ex; } // the exact step of a critically damped spring, into R.ex and R.ev
  const swing = (M, u) => M.d0 * (1 - S5(u)) + (M.orbit ? M.r * 2 * Math.PI * S5((u - U0) / (1 - U0)) + M.s * M.W * BUMP(0.5 * u / U0) : M.s * M.A * BUMP(u)); // how far round a move has the eye at the share u of its time (rad)
  function ahead(t) { // how much farther round the eye will have gone in t s of real time (rad), if the plane turns on as it does now and the finger stays: the heading's spring after a goal that turns evenly, a crash's move, the finger, and the way round a trunk. Tony, 2026-12-30: "We need predictive draw for the world renderer when hard turning is initiated, so that the fade in after fast rotation is minimized."
    // The view comes after the plane's course by 2 / W_AZ, a second, so as the plane banks into a turn this knows it before the picture turns at all
    if (!R.on) return 0; const M = R.mv, w = Math.max(0.05, R.k), a = Z.on ? 0 : R.rate, y = wrap(R.gaz - R.goal), c = y + 2 * a / w, ex = Math.exp(-w * t); let g = a * t - c + (c + (R.gazv - a + w * c) * t) * ex;
    if (M.on) g += (M.out ? M.d0 * (1 - S5((M.back + t) / M.out)) : swing(M, Math.min(1, (M.t + t) / M.T))) - R.dAz; g += H.on ? -TURN * dz(H.x) * t : H.back ? H.az * (Math.exp(-t / HOME) - 1) : 0; return g + (R.go - R.by) * (1 - (1 + W_GO * t) * Math.exp(-W_GO * t));
  }
  function start(course, I, f, o, d, cutProps, DOWN) { // a move from the eye as it stands now
    const M = R.mv, rx = R.ap[0] - f[o + 1], ry = R.ap[1] - f[o + 2], lat = -Math.sin(course) * rx + Math.cos(course) * ry; // the hit's side of the course: + its left
    const yaw = I > 0 ? f[o + 11] / I : 0; // the plane's yaw (rad/s of game time), as a ball of its spread
    const toHit = !cutProps && Math.abs(lat) > 0.02 ? (lat > 0 ? -1 : 1) : 0, turn = Math.abs(yaw) > 0.2 ? (yaw > 0 ? 1 : -1) : 0; // az's way toward the hit's side (the left: az falls), and the turn's (a left turn: az rises)
    M.s = toHit || -turn || -1; M.r = turn || -M.s; // first toward the hit's side or the inside of the turn, then round the way the plane turns (with no turn known, the way that a hit on that side turns it)
    const g = cutProps ? 1 : Math.min(1, d / ORB); M.on = 1; M.hit = cutProps ? 0 : 1; M.out = 0; M.t = 0; M.d = d; M.orbit = cutProps || d >= ORB ? 1 : 0;
    M.A = M.orbit ? 0 : SWOOP * g; M.W = M.orbit && !cutProps ? WOB : 0; M.T = M.orbit ? S.fly : S.fly * (SW0 + SW1 * g); M.z = cutProps ? 0 : Math.min(1, d); M.look = cutProps ? 0 : Math.min(1, 2 * d);
    M.e = cutProps ? 0 : ((R.apGround ? LOW : -DIP) - DOWN) * g; M.d0 = wrap(R.dAz); M.e0 = R.dEl; M.l0 = R.dL;
  }
  // frame: the eye and the point it looks at, into e[0..5]. P: the plane's eased balance point (proc/nav.js), course: its eased course (rad), vh: its eased speed over the ground (m/s of game time),
  // vel: its eased velocity (3 numbers), L0: the following cam's distance, ring: the summaries, I: its inertia as a ball (kg m^2), dt: real s since the frame before, fovH: half the view's narrower
  // angle, cut: a set (the eye starts at rest), ground: the scene's ground, crashN and crashD: proc/slowmo.js's crashes and the newest one's depth, pull: the props' pull (N)
  function frame(e, P, course, vh, vel, L0, ring, I, dt, fovH, cut, ground, SIDE, DOWN, SLOW, crashN, crashD, pull, hz, shift, off, near, wood, pivot) { // pivot (build 402): how high the pivot lies over P (m; proc/nav.js's fr.q), or none: PIV of the rest distance. wood: the woods round the plane (forestlab/limbs.js), or none. off (build 241): how far the point P lies from the plane's balance point (m), or none. near: how far the plane as it stands reaches from there (m; none: the newest summary's reach, which a set makes huge for a step, since it is measured from the balance point of the step before). hz (build 224): the ground's height at (x, y), or none; shift: the view's shift to its right (m; proc/nav.js)
    const o = FBF.ring.at(ring, ring.newest), f = ring.f, reach = f[o + 27], debris = f[o + 31], M = R.mv, own = near > 0 ? near : reach;
    actions(ring, ground);
    const azR = course - Math.PI - SIDE, LR = vh < SLOW && !M.on && debris > 0 ? Math.max(L0, Math.min(S.zout * L0, debris / Math.tan(fovH) * 1.1)) : L0; // the pole's rest: the debris in view once stopped
    const Lz = Z.on || Z.s > 1e-3 ? Math.max(1.08 * Z.w / Math.tan(fovH), TALL * Z.h) : 0; if (Z.on) { Z.o[0] = Z.x - P[0]; Z.o[1] = Z.y - P[1]; Z.o[2] = LOWER * Lz - (pivot === undefined ? PIV * L0 : pivot); } if (dt > 0) { ease(Z.s, Z.sv, Z.on, W_Z, dt); Z.s = Z.on || R.ex > 1e-3 ? R.ex : 0; Z.sv = Z.s > 0 ? R.ev : 0; } // build 214
    let lw = 0; if (cut || !R.on) { R.was = course; R.rate = 0; } else if (dt > 0) { R.rate += (wrap(course - R.was) / dt * Math.min(1, vh / SLOW) - R.rate) * (1 - Math.exp(-dt / RATE)); R.was = course; } R.goal = Z.on ? Z.az : azR; R.k = W_AZ * (Z.on ? 0.6 : Math.min(1, vh / SLOW));
    if (cut || !R.on) { R.on = 1; R.gaz = azR; R.gazv = 0; R.gel = DOWN; R.gelv = 0; R.sz[0] = 0; R.sz[1] = 0; R.sz[2] = own; R.sz[3] = 0; R.dAz = 0; R.dEl = 0; R.dL = 0; M.on = 0; R.lk.fill(0); R.lkv.fill(0); R.fo.fill(0); R.fov.fill(0); R.crashes = crashN; R.pullHi = pull; R.pull = pull; R.pullMax = pull; if (from) { R.gaz = from[1]; R.gel = from[2]; R.sz[0] = from[3]; } }
    else if (dt > 0) {
      ease(0, R.gazv, wrap(R.goal - R.gaz), R.k, dt); R.gaz += R.ex; R.gazv = R.ev; // the rest: the heading the short way round, softer when slow
      ease(R.gel, R.gelv, DOWN, W_EL, dt); R.gel = R.ex; R.gelv = R.ev; fade(R.sz, 0, Math.max(0, (Z.on ? Lz : Math.min(LR, S.zout * L0)) - L0 * Math.min(1, S.zout)), dt); fade(R.sz, 2, own, dt); // build 241 (the pole's own spring, W_L 3, up to build 240)
      if (crashN !== R.crashes) { R.crashes = crashN; if (crashD > 0 && (!M.on || crashD > M.d + 0.2)) start(course, I, f, o, crashD, false, DOWN); } // a new crash (a bigger one starts a new move from the eye as it stands)
      R.pullMax = Math.max(pull, R.pullMax * Math.exp(-dt / 30)); R.pullHi = Math.max(pull, R.pullHi * Math.exp(-dt / 0.25)); // the props' cut from full: the pull falls from near the flight's most to under CUTOFF of it
      if (R.pullHi > 0.8 * R.pullMax && R.pullMax > 1e-3 && pull < CUTOFF * R.pullHi && R.pull >= CUTOFF * R.pullHi && !M.on) { start(course, I, f, o, 0, true, DOWN); R.pullHi = pull; } R.pull = pull;
      if (M.on && M.hit && !M.out && crashD < 0) { M.out = HOMEWARD + ROUND * Math.abs(wrap(R.dAz)); M.back = 0; M.d0 = wrap(R.dAz); M.e0 = R.dEl; M.l0 = R.dL; } // build 326: the hit let the plane fly on
      if (M.on && M.out) { M.back += dt; const q = 1 - S5(M.back / M.out); R.dAz = M.d0 * q; R.dEl = M.e0 * q; R.dL = M.l0 * q; lw = M.lw * q; if (M.back >= M.out) { M.on = 0; M.out = 0; R.dAz = 0; R.dEl = 0; R.dL = 0; } }
      else if (M.on) {
        M.t += dt; const u = Math.min(1, M.t / M.T), s5 = S5(u), b = BUMP(u);
        R.dAz = swing(M, u); R.dEl = M.e0 * (1 - s5) + M.e * b; R.dL = M.l0 * (1 - s5) - (1 - S.zin) * M.z * L0 * b; // an orbit: the wobble out and back by 2 U0, the sweep from U0
        const hx = R.ap[0] - P[0], hy = R.ap[1] - P[1], hz = R.ap[2] - P[2], away = Math.sqrt(hx * hx + hy * hy + hz * hz) / Math.max(reach, 1e-3); // build 208: the hit's place from the plane's middle, in the plane's own reach
        lw = M.look * S5(u / 0.15) * (1 - S5((u - 0.7) / 0.3)) * (1 - S5(away - 1)); // build 208: the look holds the hit while the plane is at it, and it is back on the plane once the plane is twice its reach away. Before, the view stayed on the hit's place for up to 10 s, and a plane that flew on left it
        M.lw = lw;
        if (u >= 1) { M.on = 0; R.dAz = 0; R.dEl = 0; R.dL = 0; } // a whole turn is the rest's own place
      }
      for (let c = 0; c < 3; c++) { // the look toward where the damage will be, and the orbit's middle toward the hit, on their springs
        const g = R.apOn ? R.ap[c] + LEAD * vel[c] - P[c] : 0; ease(R.lk[c], R.lkv[c], lw * g, W_LOOK, dt); R.lk[c] = R.ex; R.lkv[c] = R.ev;
        ease(R.fo[c], R.fov[c], FOCUS * lw * (R.apOn ? R.ap[c] - P[c] : 0), W_F, dt); R.fo[c] = R.ex; R.fov[c] = R.ev;
      }
    }
    R.gL = L0 * Math.min(1, S.zout) + R.sz[0]; // build 241: the pole at rest, the plane's own frame (or the far pip's share of it) and what the debris or the crane takes past that
    if (cut) { H.az = from ? from[4] : 0; H.el = from ? from[5] : 0; H.back = false; from = null; } else if (dt > 0) turned(dt, f, o, M); R.az = R.gaz + R.dAz + H.az; R.el = R.gel + R.dEl + H.el; R.L = Math.max(S.zin * L0, Math.min(R.gL, L0 + R.sz[0] + R.dL)); // the eye: the rest and the move's offsets, within the camera's in and out (build 197)
    const at0 = PIV * L0, up = pivot === undefined ? at0 : at0 + (pivot - at0) * Math.min(1, R.L / L0), /* (a view that comes nearer keeps the plane where it shows) */ fx = P[0] + R.fo[0] + Z.s * Z.o[0], fy = P[1] + R.fo[1] + Z.s * Z.o[1], fz = P[2] + up + R.fo[2] + Z.s * Z.o[2], Lc = R.sz[2] + CLEAR + (off || 0) + Math.sqrt(R.fo[0] * R.fo[0] + R.fo[1] * R.fo[1] + (up + R.fo[2]) * (up + R.fo[2])); // build 197: the pivot up
    if (R.L < Lc) R.L = Lc; // never inside the plane's reach
    if (wood) { const sh = shift || 0; aside(wood, fx - Math.sin(R.az) * sh, fy + Math.cos(R.az) * sh, fz, vel, cut, dt); R.az += R.by; }
    { const sh = shift || 0, x = fx - Math.sin(R.az) * sh, y = fy + Math.cos(R.az) * sh; let g = 0; for (const s of SOON) { const xs = x + s * vel[0], ys = y + s * vel[1], zs = fz + s * Math.min(0, vel[2]); g = Math.max(g, over(hz, ground, xs, ys, s > 0 && hz ? Math.max(Math.min(zs, fz - 3 * s), Math.min(zs, hz(xs, ys) + fz - ground)) : zs, R.L, R.el, SOFT * R.L) - R.el); } // build 224: the eye climbs with the ground. (Where the ground falls ahead, the plane may follow it: it counts as no higher over it than it is now, and as at most 3 m lower for each second ahead)
      if (cut) { R.up = g; R.upv = 0; } else if (dt > 0) { ease(R.up, R.upv, g, W_UP, dt); R.up = Math.max(0, R.ex); R.upv = R.ev; }
      R.el = over(hz, ground, x, y, fz, R.L, R.el + R.up, EYE); } // never under the ground, and never behind it
    const ce = Math.cos(R.el);
    e[0] = fx + R.L * ce * Math.cos(R.az); e[1] = fy + R.L * ce * Math.sin(R.az); e[2] = fz + R.L * Math.sin(R.el); e[3] = P[0] + R.lk[0] + Z.s * Z.o[0]; e[4] = P[1] + R.lk[1] + Z.s * Z.o[1]; e[5] = P[2] + up + R.lk[2] + Z.s * Z.o[2];
    return R;
  }
  function set(zin, zout, fly) { S.zin = zin; S.zout = zout; S.fly = fly; } // build 197: the options' camera in and out, and the fly-by's real s
  return { H: H, hand: hand, frame: frame, ahead: ahead, keep: keep, take: take, reset: reset, scene: scene, Z: Z, set: set, R: R, S: S, PIV: PIV, fade: fade, IN: IN, OUT: OUT, W_IN: W_IN };
})();
