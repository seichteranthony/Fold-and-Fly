// Navigation, M0's part: a camera that follows the newest summary's balance point. It runs in real time.
// In M1's throws it stands behind the plane and to its left, with a gentle sweep, and it looks into the tree's fork, halfway between the plane and the fork's middle. In a glide
// (fn[FN.follow] = 1, build 131) it looks at the plane itself, where the frame shows it: the newest summary's place, advanced by the summary's age (fn[FN.age], build 139). And it leads
// its smoothed target by the plane's own move over the smoothing's lag, so a steady glide stays in the middle of the view, at any pace of game time. A set (home, a glide's start) cuts to the plane.
// Build 180: the point that the view looks at and its heading are anchors on critically damped springs (ease), in game time. The point follows the newest summaries' places alone, and the summary's
// age and the spring's lag go by the eased velocity; the heading follows the eased course. A hit's summaries flip their velocity from slot to slot, and up to build 179 the view shook with them.
// Build 139, the following cam (Tony, 2026-12-11; spec 9.5): in a glide the view stands behind the plane's course, SIDE to its left, and it looks forward and DOWN at the plane. It stands
// at the distance where FREE of the screen's width stays free on each side of the plane: stand() finds that distance from the plane's own joints, level and on its course, so a bank brings it no nearer.
// On the phone the big daddy's wing tips set it. A tail's tip sets one side where it shows farther out than the wing's tip (the smaller stages, and a wide screen).
// Build 135: in a cruise it also gives the floor's picture its place (fn[FN.floor]): the plane's place in whole meters, so the floor's lines stay where they are in the world, and the plane's
// height smoothed over FLOOR seconds, so a dive or a climb shows against the floor for a while before the floor follows. The floor's picture lies FBF.world.W.glide m under that height, and
// it follows sooner in proportion as the plane comes nearer to it than that, so no fall reaches it: at a steady fall of s m/s the gap is D / (1 + s FLOOR / D), and somewhat more where a frame's fall is large.
// And the view stays behind the plane's course (spec 9.5: the view glides back when the plane comes off its course): a cruise has no end, so a plane that turned would show its side or its front from then on.
// Build 142: stand() fits the plane as it stands (proc/stands.js): its own joints about their rest middle, so after a cut the view frames the plane that flies on, not the whole design.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.nav = (function () {
  'use strict';
  const WP = 8, WH = 2, CUT = 2, FLOOR = 3, VW = 1 / 60; // build 180 (Tony, 2026-12-17, 00:19: "there was a moment the camera vibrated on the tree crash test. The camera anchors should be eased so they can never do that"), Claude's numbers: rad/s of game time, the springs of the view's anchors (ease): the plane's place that the view follows (WP) and the view's heading behind the course (WH); VW (build 181): s of game time, the span of places that gives the plane's velocity; m: a move of the plane between two frames that only a set makes; s: the smoothing of the height that the floor's picture follows. Builds 131 to 179 smoothed the point toward the newest summary's place advanced by that summary's velocity, led it by that velocity, and turned the heading toward that velocity's course: a hit's summaries flip their velocity, and the view shook with them. At a sudden stop the eased point runs past the plane by its speed / (e WP), 0.23 m at 5 m/s, and comes back with no swing
  const SLOW = 1, HOME = Math.PI / 2, BACK = Math.PI / 2 + 2.2; // m/s: under this speed over the ground the heading's spring is softer in proportion, so a plane that falls straight down
  // does not spin it; rad: the course at home and in the throws (+y), and in the throws the eye's place round the plane from its course: behind it and to its left
  const SIDE = 5 * Math.PI / 180, DOWN = 22.5 * Math.PI / 180, FREE = 0.05, FOV = 55 * Math.PI / 180; // the following cam. Tony's: the eye stands SIDE to the left of straight behind ("like 5 degrees", enough to see the rudders),
  // FREE of the screen's width stays free on each side of the plane, and it looks DOWN at the plane (build 197, Tony 2026-12-18: "use 22.5 degrees"; Claude's 15 up to build 196). Claude's: the lens that the view had (FOV, top to bottom)
  const pl = { P: null, n: 0, Sx: null, m: null, I: 0, ground: 0 }, fit = new Float64Array(4), pv = new Float64Array(3), vv = new Float64Array(3); // build 181: m the joints' masses, I the plane's inertia about its middle as a ball (proc/rig.js's spin), ground the scene's ground; pv: the rig's focus base // the plane that the following cam frames: its joints' rest places about the design's balance point, as the GPU holds them (4 numbers a joint), and the plane
  // as it stands (Sx: its joints and their rest middle, or none for the whole design); fit: 0 the screen's aspect that the fit holds for (0: none yet), 1 the eye's distance from the balance point
  // along the view (m), 2 the view's shift to its right (m), 3 the version of the plane as it stands that the fit holds for
  const st = new Float64Array(13), e = new Float64Array(8), V = new Float32Array(16), Pm = new Float32Array(16), vp = new Float32Array(16); // st: 0-2 the smoothed target, 3 the orbit angle, 4 1 once it has a target, 5-7 the plane's balance point a frame before, 8 the height that the floor's picture follows, 9 the course that the view stands behind (rad), 10 1 once a cruise gave it one, 11 the game time that the frame before showed (s); e: the eye, the target, the field of view and the aspect, passed in a typed array so no number is boxed
  const A = new Float64Array(10); // build 180: the anchors' springs. 0-2 the newest summaries' place, eased; 3-5 its velocity (m/s of game time): the plane's motion from its places alone, for a hit's summaries flip their
  // velocity from one slot to the next; 6-8 the goal of the frame before; 9 the heading's rate (rad/s of game time)
  function ease(i, g0, g1, dt, w) { // anchor i (A[i], its velocity A[i + 3]) over dt, its goal moving from g0 to g1 in that time, with the stiffness w: the exact step of x'' = -w^2 (x - g) - 2 w x' (critical damping)
    // for a goal on that line, stable at any dt. At a steady speed the anchor lags its goal by 2 / w of that speed, at any frame rate; a goal that shakes at a rate W comes through at about (w / W)^2 of its size
    const sl = (g1 - g0) / dt, ex = Math.exp(-w * dt), y = A[i] - g0 + 2 * sl / w, z = A[i + 3] - sl, t = (z + w * y) * dt; // y, z: the anchor off the goal's own steady path
    A[i] = g1 - 2 * sl / w + (y + t) * ex; A[i + 3] = sl + (z - w * t) * ex;
  }
  function reset() { st.fill(0); st[9] = HOME; A.fill(0); FBF.rig.reset(); }
  st[9] = HOME;
  function plane(St, Sx, Wn) { pl.P = St.pos; pl.n = St.n; pl.Sx = Sx || null; pl.m = St.jointMass; pl.ground = FBF.world.make(St).ground; pl.Wn = Wn || null; fit[0] = 0; } // Wn (build 199): the world, whose ground under the plane the crash camera keeps over // the frame that flies, and the plane as it stands (main.js gives them at the start)
  function stand(aspect) { // where the following cam stands for a screen of this aspect. Each joint lies x across the view and z along it, from the balance point. With the eye d back and s to the right, a joint shows at
    // (x - s) / ((d + z) h) of the half width, h the half width's tangent. Within 1 - 2 FREE on the right asks d >= x / h' - z - s / h', and on the left d >= -x / h' - z + s / h' (h' = (1 - 2 FREE) h).
    // The least d holds both with the same s: half the sum of the two largest terms, and s from their difference
    const h = Math.tan(FOV / 2) * aspect * (1 - 2 * FREE), cs = Math.cos(SIDE), ss = Math.sin(SIDE), cd = Math.cos(DOWN), sd = Math.sin(DOWN), P = pl.P, Sx = pl.Sx, cx = Sx ? Sx.c[0] : 0, cy = Sx ? Sx.c[1] : 0, cz = Sx ? Sx.c[2] : 0;
    let aR = -Infinity, aL = -Infinity, I = 0;
    for (let i = 0; i < pl.n; i++) { // the design's nose points along +y, and the eye stands behind it and to its left: the view's right is (cs, -ss, 0) and its way is (cd ss, cd cs, -sd)
      if (Sx && !Sx.on[i]) continue; // build 142: a part that left is not the plane
      const px = P[i * 4] - cx, py = P[i * 4 + 1] - cy, pz = P[i * 4 + 2] - cz, x = px * cs - py * ss, z = cd * (px * ss + py * cs) - sd * pz;
      if (x / h - z > aR) aR = x / h - z;
      I += (Sx ? Sx.m[i] : pl.m ? pl.m[i] : 0) * (px * px + py * py + pz * pz); // build 181: the plane's inertia about its rest middle (build 205: from the parts that stand)
      if (-x / h - z > aL) aL = -x / h - z;
    }
    fit[0] = aspect; fit[1] = 0.5 * (aR + aL); fit[2] = 0.5 * h * (aR - aL); fit[3] = Sx ? Sx.ver : 0; pl.I = 2 / 3 * I;
  }
  function lookAt(M, e) { // up is +z
    const ex = e[0], ey = e[1], ez = e[2], tx = e[3], ty = e[4], tz = e[5];
    let zx = ex - tx, zy = ey - ty, zz = ez - tz; const zl = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1; zx /= zl; zy /= zl; zz /= zl; // Math.sqrt, because Math.hypot builds its arguments on the heap
    let xx = -zy, xy = zx, xz = 0; const xl = Math.sqrt(xx * xx + xy * xy) || 1; xx /= xl; xy /= xl; // x = up cross z
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    M[0] = xx; M[1] = yx; M[2] = zx; M[3] = 0; M[4] = xy; M[5] = yy; M[6] = zy; M[7] = 0; M[8] = xz; M[9] = yz; M[10] = zz; M[11] = 0;
    M[12] = -(xx * ex + xy * ey + xz * ez); M[13] = -(yx * ex + yy * ey + yz * ez); M[14] = -(zx * ex + zy * ey + zz * ez); M[15] = 1;
  }
  function perspective(M, e, near, far) { // WebGPU depth runs 0 to 1
    const f = 1 / Math.tan(e[6] / 2), aspect = e[7]; M.fill(0);
    M[0] = f / aspect; M[5] = f; M[10] = far / (near - far); M[11] = -1; M[14] = near * far / (near - far);
  }
  function mul(O, A, B) { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k]; O[c * 4 + r] = s; } } // column-major, as WGSL reads it
  function frame(fn, ring) { // the view and projection for this frame: its real time at fn[FN.dt] (s) and the canvas's aspect at fn[FN.aspect]
    const FN = FBF.FN, dtReal = fn[FN.dt], aspect = fn[FN.aspect];
    const fw = fn[FN.follow] > 0.5 ? 1 : 0; // 1: the view is on the plane (a glide)
    if (ring.newest >= 0) {
      const o = FBF.ring.at(ring, ring.newest), f = ring.f;
      const jx = f[o + 1] - st[5], jy = f[o + 2] - st[6], jz = f[o + 3] - st[7], cut = !st[4] || jx * jx + jy * jy + jz * jz > CUT * CUT; // a set moves the plane at once, and the view cuts with it
      let s1 = ring.newest, tb = 0; // build 181: the plane's velocity from its places alone, over VW of game time back (a hit's summaries flip their velocity from slot to slot)
      while (tb < VW && FBF.ring.has(ring, s1 - 1) && ring.newest - s1 < 250) { // build 183: never back across a set (a jump of CUT or more between two slots, as the cut's own rule). Build 182's phone run:
        // the part's leave check sets the plane 3000 m up at step 1, the window reached back to step 0 at home, its velocity was 360 km/s, and the eye flew off the plane for the whole check
        const a = FBF.ring.at(ring, s1), b = FBF.ring.at(ring, s1 - 1), dx = f[a + 1] - f[b + 1], dy = f[a + 2] - f[b + 2], dz = f[a + 3] - f[b + 3]; if (dx * dx + dy * dy + dz * dz > CUT * CUT) break;
        tb += f[a + 12]; s1--;
      }
      const o1 = FBF.ring.at(ring, s1), ag = fn[FN.age], dtg = cut ? 0 : fn[FN.show] - st[11]; st[11] = fn[FN.show]; // dtg: s of game time that this frame advanced (less than 0 where the clock learned that its newest slots were shorter)
      for (let c = 0; c < 3; c++) { // build 181: the goal is the plane where the frame draws it, the newest summary's place moved on by its age, and it lies inside the spring, so a goal that the clock corrects
        // eases in and never jumps. Up to build 180 the age's move stood outside the spring, by the eased velocity: the view jumped with every new age, and in a hit the age counted the queue's substeps as steps
        const vc = tb > 0 ? (f[o + 1 + c] - f[o1 + 1 + c]) / tb : 0, g = f[o + 1 + c] + ag * vc;
        if (cut) { A[3 + c] = vc; A[c] = g - 2 / WP * vc; } else if (dtg > 0) ease(c, A[6 + c], g, dtg, WP);
        A[6 + c] = g;
      }
      if (cut) A[9] = 0;
      st[0] = A[0] + 2 / WP * A[3]; st[1] = A[1] + 2 / WP * A[4]; st[2] = A[2] + 2 / WP * A[5]; // the spring's own lag at a steady speed, led by its eased velocity: a steady glide stays where the frame shows the plane
      st[4] = 1; st[5] = f[o + 1]; st[6] = f[o + 2]; st[7] = f[o + 3];
      const D = FBF.world.W.glide, gap = f[o + 3] - st[8] + D; // from the floor's picture up to the plane
      st[8] += (f[o + 3] - st[8]) * (cut || gap <= 0 ? 1 : 1 - Math.exp(-dtReal * Math.max(1, D / gap) / FLOOR)); fn[FN.floor] = Math.round(f[o + 1]); fn[FN.floor + 1] = Math.round(f[o + 2]); fn[FN.floor + 2] = st[8];
      st[12] = cut ? 1 : 0; // build 181: a cut, for the rig below
      if (!fw) { st[9] = HOME; st[10] = 0; A[9] = 0; } // M1's world view stands behind home's course
    }
    st[3] += dtReal * 0.2; // the sweep's clock
    if (fw) { // the following cam: behind the course and SIDE to its left, looking DOWN at the plane, at the distance that stand() finds. Build 181: the crash camera's rig (proc/rig.js) holds the eye
      // there on its springs in a glide, and in a hit it swings, zooms and sweeps round the plane from the hit's own motion, and settles behind the course after it
      if (fit[0] !== aspect || (pl.Sx && fit[3] !== pl.Sx.ver)) stand(aspect); // build 142: and again when the plane as it stands changes
      if (ring.newest >= 0) {
        const vh = Math.sqrt(A[3] * A[3] + A[4] * A[4]), course = vh > 1e-6 ? Math.atan2(A[4], A[3]) : st[9], half = Math.min(FOV / 2, Math.atan(Math.tan(FOV / 2) * aspect)); if (vh > 1e-6) st[9] = course;
        pv[0] = st[0]; pv[1] = st[1]; pv[2] = st[2];
        vv[0] = A[3]; vv[1] = A[4]; vv[2] = A[5];
        const gz = pl.Wn ? FBF.world.heightAt(pl.Wn, pv[0], pv[1]) : pl.ground; // build 199: the ground under the plane (the valley's, or home's flat ground)
        const R = FBF.rig.frame(e, pv, course, vh, vv, fit[1], ring, pl.I, dtReal, half, st[12] > 0.5, gz, SIDE, DOWN, SLOW, fn[FN.crashN], fn[FN.crash], fn[FN.pull]); // build 182: the crash's count and depth from proc/slowmo.js
        const sx = -Math.sin(R.az) * fit[2], sy = Math.cos(R.az) * fit[2]; e[0] += sx; e[3] += sx; e[1] += sy; e[4] += sy; // the view's shift to its right that frames the plane between its free sides
      }
    } else { // M1's world: behind the plane and to its left, looking ahead into the tree's fork, with a gentle sweep that swings 0.45 rad either way
      const az = st[9] - BACK + 0.45 * Math.sin(st[3] * 0.25), tx = 0.5 * st[0], ty = 0.5 * st[1] + 0.3, tz = 0.5 * st[2]; // halfway between the plane and the fork's middle
      e[0] = tx + 2.5 * Math.cos(az); e[1] = ty + 2.5 * Math.sin(az); e[2] = tz + 1.2; e[3] = tx; e[4] = ty; e[5] = tz;
    }
    e[6] = FOV; e[7] = aspect;
    lookAt(V, e);
    perspective(Pm, e, 0.05, fw ? 4000 : 200); // a cruise sees its floor to the horizon
    mul(vp, Pm, V);
    fn[FN.eye] = e[0]; fn[FN.eye + 1] = e[1]; fn[FN.eye + 2] = e[2]; fn[FN.eye + 3] = e[6]; // for the draw: the eye (the ground's lines fade by it), and at eye + 3 the field of view
    return vp;
  }
  return { reset: reset, plane: plane, frame: frame, lookAt: lookAt, perspective: perspective, mul: mul, vp: vp, eye: e, at: st.subarray(0, 3), CAM: { side: SIDE, down: DOWN, free: FREE, fov: FOV }, fit: fit }; // at (build 198): the plane's middle as the frame draws it (the bird camera's window looks at it) // vp and eye: the newest frame's, for a touch to find the plane on the screen (proc/touch.js)
})();
