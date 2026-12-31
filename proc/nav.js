// Navigation, M0's part: a camera that follows the newest summary's balance point. It runs in real time.
// In M1's throws it stands behind the plane and to its left, with a gentle sweep, and it looks into the tree's fork, halfway between the plane and the fork's middle. In a glide
// (fn[FN.follow] = 1, build 131) it looks at the plane itself, where the frame shows it: the newest summary's place, advanced by the summary's age (fn[FN.age], build 139). And it leads
// its smoothed target by the plane's own move over the smoothing's lag, so a steady glide stays in the middle of the view, at any pace of game time. A set (home, a glide's start) cuts to the plane.
// Build 180: the point that the view looks at and its heading are anchors on critically damped springs (ease), in game time. The point follows the newest summaries' places alone, and the summary's
// age and the spring's lag go by the eased velocity; the heading follows the eased course. A hit's summaries flip their velocity from slot to slot, and up to build 179 the view shook with them.
// Build 208 (Tony, 2026-12-22, 18:57: "right now it gets all choppy when I crash into stuff. like the viewport moves on then the plane catches up or similar judder"): the plane's place in the view comes from the
// GPU (render/draw.wgsl's aimC), from the two steps that the frame draws. Up to build 207 the page guessed it: the newest summary's place moved on by its age. In a hit the steps on their way are up to 32
// times shorter than the page knows, so the guess ran 0.16 m past the plane in 80 ms, and the spring held it there for seconds, because game time nearly stands in a hit. The springs here take each summary's own
// place and time, so they hold no guess, and the page's view differs from the GPU's by the last few steps' motion only. The page's view serves the touches and the marks on the page. aimC moves it onto the plane.
// Build 139, the following cam (Tony, 2026-12-11; spec 9.5): in a glide the view stands behind the plane's course, SIDE to its left, and it looks forward and DOWN at the plane. It stands
// at the distance where FREE of the screen's width stays free on each side of the plane: stand() finds that distance from the plane's own joints, level and on its course, so a bank brings it no nearer.
// On the phone the big daddy's wing tips set it. A tail's tip sets one side where it shows farther out than the wing's tip (the smaller stages, and a wide screen).
// Build 135: in a cruise it also gives the floor's picture its place (fn[FN.floor]): the plane's place in whole meters, so the floor's lines stay where they are in the world, and the plane's
// height smoothed over FLOOR seconds, so a dive or a climb shows against the floor for a while before the floor follows. The floor's picture lies FBF.world.W.glide m under that height, and
// it follows sooner in proportion as the plane comes nearer to it than that, so no fall reaches it: at a steady fall of s m/s the gap is D / (1 + s FLOOR / D), and somewhat more where a frame's fall is large.
// And the view stays behind the plane's course (spec 9.5: the view glides back when the plane comes off its course): a cruise has no end, so a plane that turned would show its side or its front from then on.
// Build 142: stand() fits the plane as it stands (proc/stands.js): its own joints about their rest middle, so after a cut the view frames the plane that flies on, not the whole design.
// Build 241 (Tony, 2026-12-25, 17:29: "View never jumps. View frame should have a 60s fade when disturbed inward, but only 1s when spreading outward."): a part that comes off or joins moves the plane's balance point at once, by up to 0.2 m, and it changes the frame that stand() fits. Up to build 240 the view took both as they came.
// - The balance point's jumps: in a step whose summary names another generation of the pieces (word 24) the place moves by the plane's own motion and by a jump. The springs here and on the GPU (aimC) follow the place less the sum of all its jumps (J), so no jump reaches the view. The point that the view stands about is that place and W, which goes after J within rig.IN s
// - The frame's two sides (sd): how far back the eye must stand for the joints at the right and at the left, each on proc/rig.js's fade. A wing that comes off lets its side come in within 60 s, and the other side stays. A wing that grows takes its side out within 1 s. stand() fits the sides about the balance point that the read gave it (Jf: the jumps up to there), and sides() moves them to the point that the view stands about
// Build 402 (Tony, 2026-12-31, 14:05 UTC: "Adjust the camera so that in horizontal view mode, the tail stays on screen and reachable, similar to the wings."): stand() fits the picture's height too. A phone on its side is so low that a frame set by the wing tips alone left the tail under the picture's lower edge.
// - The top of the plane keeps FREE of the height, and its tail keeps FREE over the part that the page's own things cover at the bottom (the hand of cards at rest). The eye stands at the larger of the two distances, the width's and the height's
// - A plane flies with its nose up, by 7 to 10 degrees where the flight starts, and that lowers its tail in the picture. So the height holds for the level plane and for one with its nose LEAN up
// - No wing tip lies behind the instruments in the upper corners (the small viewport at the right, the compass at the left): what reaches so far out to a side shows under them
// - The point that the eye looks at lies rig.PIV of the distance over the balance point, as before, and only as much lower as the tail needs (fr.q). On a phone upright the wing tips set the distance as before, and only the smallest plane's tail asks for a lower point
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.nav = (function () {
  'use strict';
  const WP = 24, CUT = 2, FLOOR = 3; // Claude's numbers. WP: rad/s of game time, the spring of the plane's place in the view (ease; build 180: Tony, 2026-12-17, 00:19: "there was a moment the camera vibrated on the tree crash test. The camera anchors should be eased so they can never do that"). At a sudden
  // stop the eased point runs past the plane by its speed / (e WP): 0.08 m at 5 m/s, and it comes back with no swing. Build 208: 24, from 8 (0.23 m), because the place is exact now and needs less smoothing. CUT: m, a move of the plane between two steps that only a set makes. FLOOR: s, the smoothing of the height that the floor's picture follows
  const SLOW = 1, HOME = Math.PI / 2, BACK = Math.PI / 2 + 2.2; // m/s: under this speed over the ground the heading's spring is softer in proportion, so a plane that falls straight down
  // does not spin it; rad: the course at home and in the throws (+y), and in the throws the eye's place round the plane from its course: behind it and to its left
  const SIDE = 5 * Math.PI / 180, DOWN = 22.5 * Math.PI / 180, FREE = 0.05, FOV = 55 * Math.PI / 180; // the following cam. Tony's: the eye stands SIDE to the left of straight behind ("like 5 degrees", enough to see the rudders),
  // FREE of the screen's width stays free on each side of the plane, and it looks DOWN at the plane (build 197, Tony 2026-12-18: "use 22.5 degrees"; Claude's 15 up to build 196). Claude's: the lens that the view had (FOV, top to bottom)
  const pl = { P: null, n: 0, Sx: null, m: null, I: 0, ground: 0 }, fit = new Float64Array(12), fr = { J: new Float64Array(3), Jf: new Float64Array(3), W: new Float64Array(6), raw: new Float64Array(3), v: new Float64Array(3), sd: new Float64Array(10), q: 0, gen: 0, on: false, off: 0, L: 0, s: 0, mid: new Float64Array(3), piv: new Float64Array(3) }, // build 241: fit 4 and 5, what the joints at the right and at the left ask for (m), and 6 how far the plane reaches from its balance point (m). build 402: fit 8 and 9, what the highest and the lowest joint ask for in the picture's height (m), 10 what the upper corners ask for (the eye's distance, m), and 11 the number of the page's cover that they hold for. sd 4 to 9: those three with their speeds. q: how high the point that the eye looks at lies over the view's point (m). fr: J, Jf, W with its speed, the balance point of the step before and its generation, the sides with their speeds, how far the view's point lies from the balance point (m), the eye's distance and the view's shift as this frame has them, the balance point (mid) and the view's point (piv) in the world
    pv = new Float64Array(3), vv = new Float64Array(3), pw = new Float64Array(6); // build 181: m the joints' masses, I the plane's inertia about its middle as a ball (proc/rig.js's spin), ground the scene's ground; pv: the rig's focus base // the plane that the following cam frames: its joints' rest places about the design's balance point, as the GPU holds them (4 numbers a joint), and the plane
  // as it stands (Sx: its joints and their rest middle, or none for the whole design); fit: 0 the screen's aspect that the fit holds for (0: none yet), 1 the eye's distance from the balance point
  // along the view (m), 2 the view's shift to its right (m), 3 the version of the plane as it stands that the fit holds for
  const st = new Float64Array(13), aim = { on: 0, cut: 1, w: WP, at: st.subarray(0, 3), J: fr.J, k: 0, set: -1, two: -1 }, // (J and k, build 241: the balance point's jumps up to the step k, the newest that this page knows; aimC adds those of the steps after it. set: the newest step that sets the plane somewhere (home, a cruise's start; proc/main.js's fill), where the view cuts, however short the way. two, build 289: the second step of the newest pair, from proc/main.js's draw)
    e = new Float64Array(8), V = new Float32Array(16), Pm = new Float32Array(16), vp = new Float32Array(16); // st: 0-2 the smoothed target, 3 the orbit angle, 4 1 once it has a target, 5-7 and 11 free, 8 the height that the floor's picture follows, 9 the course that the view stands behind (rad), 10 the newest step whose summary the spring took; aim: for the GPU's aim (render.js): 1 while the view follows the plane, 1 where its anchor starts anew, the spring's rate, the anchor's place here; e: the eye, the target, the field of view and the aspect, passed in a typed array so no number is boxed
  const A = new Float64Array(9); // build 180: the anchor's spring. 0-2 the plane's place, eased; 3-5 its velocity (m/s of game time): the plane's motion from its places alone, for a hit's summaries flip their
  // velocity from one slot to the next; 6-8 the place at the step before
  function ease(i, g0, g1, dt, w) { // anchor i (A[i], its velocity A[i + 3]) over dt, its goal moving from g0 to g1 in that time, with the stiffness w: the exact step of x'' = -w^2 (x - g) - 2 w x' (critical damping)
    // for a goal on that line, stable at any dt. At a steady speed the anchor lags its goal by 2 / w of that speed, at any frame rate; a goal that shakes at a rate W comes through at about (w / W)^2 of its size
    const sl = (g1 - g0) / dt, ex = Math.exp(-w * dt), y = A[i] - g0 + 2 * sl / w, z = A[i + 3] - sl, t = (z + w * y) * dt; // y, z: the anchor off the goal's own steady path
    A[i] = g1 - 2 * sl / w + (y + t) * ex; A[i + 3] = sl + (z - w * t) * ex;
  }
  let bore = null, Vr = null; const hz = (x, y) => { if (bore) { const z = FBF.road.floorIn(Vr, bore, x, y); if (z === z) return z; } return FBF.world.heightAt(pl.Wn, x, y); }; // bore (build 381): the tunnel that the plane is in or comes to, where the ground is its floor (proc/road.js's hole). build 224: the ground's height at a place, for the line from the plane to the eye (proc/rig.js's over)
  function reset() { bore = null; st.fill(0); st[9] = HOME; st[10] = -1; A.fill(0); aim.on = 0; fr.J.fill(0); fr.Jf.fill(0); fr.W.fill(0); fr.gen = 0; fr.on = false; aim.k = 0; aim.set = -1; aim.two = -1; FBF.rig.reset(); }
  st[9] = HOME; st[10] = -1;
  function plane(St, Sx, Wn) { pl.P = St.pos; pl.n = St.n; pl.Sx = Sx || null; pl.m = St.jointMass; pl.ground = FBF.world.make(St).ground; pl.Wn = Wn || null; fit[0] = 0; } // Wn (build 199): the world, whose ground under the plane the crash camera keeps over // the frame that flies, and the plane as it stands (main.js gives them at the start)
  const hide = { foot: 0, side: 0, head: 0, n: 0 }, cover = (o) => { for (const k in o) if (Math.abs(hide[k] - o[k]) > 1e-3) { hide[k] = o[k]; hide.n++; } }, T2 = Math.tan(FOV / 2), CD = Math.cos(DOWN), SD = Math.sin(DOWN), LEAN = 10 * Math.PI / 180, HT = T2 * (1 - 2 * FREE), KT = CD + HT * SD, low = () => T2 * (1 - 2 * (FREE + hide.foot)); // cover: what the page's own things cover: foot at the bottom, a share of the picture's height (proc/cardhand.js), and side by head in each upper corner, shares of its width and its height (proc/main.js). LEAN: rad (Claude's). HT and low(): how far over and under its middle the picture may show the plane (tangents)
  function tall(T, B, L) { // the picture's height. A joint y up and z along the view from the view's point shows at (y - q CD) / (L + z + q SD), with the eye L back from a point q over it. That is at most HT where q KT >= T - HT L, T the largest y - HT z, and at least -low() where q kb <= low() L - B, B the largest -y - low() z. The least L that leaves a q: tall.L. And at a given L the q nearest to the pivot's own height
    const hb = low(), kb = CD - hb * SD; if (L === undefined) return (T / KT + B / kb) / (HT / KT + hb / kb); return Math.max((T - HT * L) / KT, Math.min((hb * L - B) / kb, FBF.rig.PIV * L)); }
  const up2 = (k, x, y, z, cs, ss) => { const c = k ? Math.cos(LEAN) : 1, s = k ? Math.sin(LEAN) : 0, w = x * ss + (y * c - z * s) * cs, v = y * s + z * c; return [SD * w + CD * v, CD * w - SD * v]; }; // a joint of the level plane (k 0) or of one with its nose up (1): how high it lies in the view, and how far along it (m)
  function stand(aspect, turn, from) { // (build 319: turn, how far the view's course stands to the left of the nose, rad; from, the point of the design to count from. None of them in a flight) where the following cam stands for a screen of this aspect. Each joint lies x across the view and z along it, from the balance point. With the eye d back and s to the right, a joint shows at
    // (x - s) / ((d + z) h) of the half width, h the half width's tangent. Within 1 - 2 FREE on the right asks d >= x / h' - z - s / h', and on the left d >= -x / h' - z + s / h' (h' = (1 - 2 FREE) h).
    // The least d holds both with the same s: half the sum of the two largest terms, and s from their difference
    const h = Math.tan(FOV / 2) * aspect * (1 - 2 * FREE), sa = SIDE - (turn || 0), cs = Math.cos(sa), ss = Math.sin(sa), cd = Math.cos(DOWN), sd = Math.sin(DOWN), P = pl.P, Sx = pl.Sx, c = from || (Sx ? Sx.c : NIL), cx = c[0], cy = c[1], cz = c[2];
    const hb = low(); let aR = -Infinity, aL = -Infinity, aT = -Infinity, aB = -Infinity, I = 0, far = 0; const go = FBF.slide ? FBF.slide.reach() : null; fit[7] = go ? 1 : 0; // go (build 292): a body that slides out or in, which the view keeps room for
    for (let i = 0; i < pl.n; i++) { // the design's nose points along +y, and the eye stands behind it and to its left: the view's right is (cs, -ss, 0) and its way is (cd ss, cd cs, -sd)
      const there = !Sx || Sx.on[i]; if (!there && !(go && go.of[i] >= 0)) continue; // build 142: a part that left is not the plane
      const px = P[i * 4] - cx, py = P[i * 4 + 1] - cy, pz = P[i * 4 + 2] - cz, x = px * cs - py * ss, z = cd * (px * ss + py * cs) - sd * pz; far = Math.max(far, px * px + py * py + pz * pz);
      if (x / h - z > aR) aR = x / h - z;
      if (there) I += (Sx ? Sx.m[i] : pl.m ? pl.m[i] : 0) * (px * px + py * py + pz * pz); // build 181: the plane's inertia about its rest middle (build 205: from the parts that stand)
      if (-x / h - z > aL) aL = -x / h - z; for (let k = 0; k < 2; k++) { const [y, zz] = up2(k, px, py, pz, cs, ss); aT = Math.max(aT, y - HT * zz); aB = Math.max(aB, -y - hb * zz); }
    }
    fit[0] = aspect; fit[8] = aT; fit[9] = aB; fit[11] = hide.n; const wide = T2 * aspect * (1 - 2 * hide.side), roof = T2 * (1 - 2 * hide.head), l0 = Math.max(0.5 * (aR + aL), tall(aT, aB)); let L = l0;
    if (hide.head > 0) for (let k = 0; k < 40; k++, L *= 1.02) { const q = tall(aT, aB, L), s = 0.5 * h * (aR - aL); let ok = true; for (let i = 0; i < pl.n && ok; i++) if (!Sx || Sx.on[i]) { const px = P[i * 4] - cx, py = P[i * 4 + 1] - cy, pz = P[i * 4 + 2] - cz, x = Math.abs(px * cs - py * ss - s); for (let j = 0; j < 2 && ok; j++) { const [y, z] = up2(j, px, py, pz, cs, ss), Z = L + z + q * sd; ok = y - q * cd <= roof * Z || x <= wide * Z; } } if (ok) break; } // step by step farther back, until no joint lies in an upper corner
    fit[10] = L > l0 ? L : 0; fit[1] = L; fit[2] = 0.5 * h * (aR - aL); fit[3] = Sx ? Sx.ver : 0; fit[4] = aR; fit[5] = aL; fit[6] = Math.sqrt(far); pl.I = 2 / 3 * I;
  }
  const NIL = [0, 0, 0]; function need(aspect, Sx, turn, from) { // build 319: the frame's sides (right, left, and build 402: top, bottom and the upper corners) for a plane as it stands in Sx, as stand finds them: for the self test's show (proc/device.js), which opens the frame ahead of the plane that grows
    const was = pl.Sx, f = fit.slice(), I = pl.I; pl.Sx = Sx; stand(aspect, turn, from); const o = [fit[4], fit[5], fit[8], fit[9], fit[10]]; pl.Sx = was; fit.set(f); pl.I = I; return o; }
  let guide = null; const lead = (v) => { guide = v; }; // from the show: the frame's five sides and the course that the view stands behind (rad), or none
  function sides(aspect, course, dt, set) { // build 241: the frame's two sides for this frame, and from them the eye's distance (fr.L) and the view's shift to its right (fr.s). set: they stand at their goals at once (a cut, a view that starts, another shape of the screen)
    const h = Math.tan(FOV / 2) * aspect * (1 - 2 * FREE), az = course - Math.PI - SIDE, cd = Math.cos(DOWN), J = fr.J, W = fr.W, Jf = fr.Jf; if (set) for (let c = 0; c < 3; c++) { W[c] = J[c]; W[3 + c] = 0; }
    else if (dt > 0) { const w = FBF.rig.W_IN, ex = Math.exp(-w * dt); for (let c = 0; c < 3; c++) { const y = W[c] - J[c], t = (W[3 + c] + w * y) * dt; W[c] = J[c] + (y + t) * ex; W[3 + c] = (W[3 + c] - w * t) * ex; } }
    const o = guide ? NIL : Jf, x = W[0] - o[0], y = W[1] - o[1], z = W[2] - o[2], /* (the show counts from the balance point before its first jump) */ r = (-Math.sin(az) * x + Math.cos(az) * y) / h, f = -Math.cos(az) * x - Math.sin(az) * y, b = cd * f - SD * z, t = SD * f + cd * z, hb = low(); // the view's point from the balance point of the fit: to the view's right (over h), along its way, and up in the picture
    const gR = (guide ? guide[0] : fit[4]) - r + b, gL = (guide ? guide[1] : fit[5]) + r + b, gT = (guide ? guide[2] : fit[8]) - t + HT * b, gB = (guide ? guide[3] : fit[9]) + t + hb * b, sd = fr.sd; if (set || guide) { sd.fill(0); sd[0] = gR; sd[2] = gL; sd[4] = gT; sd[6] = gB; sd[8] = guide ? guide[4] : fit[10]; } else { FBF.rig.fade(sd, 0, gR, dt); FBF.rig.fade(sd, 2, gL, dt); FBF.rig.fade(sd, 4, gT, dt); FBF.rig.fade(sd, 6, gB, dt); FBF.rig.fade(sd, 8, fit[10], dt); }
    fr.L = Math.max(0.5 * (sd[0] + sd[2]), tall(sd[4], sd[6]), sd[8]); fr.q = tall(sd[4], sd[6], fr.L); fr.s = 0.5 * h * (sd[0] - sd[2]); fr.off = Math.sqrt((W[0] - J[0]) * (W[0] - J[0]) + (W[1] - J[1]) * (W[1] - J[1]) + (W[2] - J[2]) * (W[2] - J[2]));
  }
  function lookAt(M, e, up) { // up: the picture's up in the world, or none for +z (build 287: Remy's camera is pinned to the plane and turns with it)
    const ex = e[0], ey = e[1], ez = e[2], tx = e[3], ty = e[4], tz = e[5];
    let zx = ex - tx, zy = ey - ty, zz = ez - tz; const zl = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1; zx /= zl; zy /= zl; zz /= zl; // Math.sqrt, because Math.hypot builds its arguments on the heap
    const ux = up ? up[0] : 0, uy = up ? up[1] : 0, uz = up ? up[2] : 1; let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx; const xl = Math.sqrt(xx * xx + xy * xy + xz * xz) || 1; xx /= xl; xy /= xl; xz /= xl; // x = up cross z
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    M[0] = xx; M[1] = yx; M[2] = zx; M[3] = 0; M[4] = xy; M[5] = yy; M[6] = zy; M[7] = 0; M[8] = xz; M[9] = yz; M[10] = zz; M[11] = 0;
    M[12] = -(xx * ex + xy * ey + xz * ez); M[13] = -(yx * ex + yy * ey + yz * ez); M[14] = -(zx * ex + zy * ey + zz * ez); M[15] = 1;
  }
  function perspective(M, e, near, far) { // WebGPU depth runs 0 to 1
    const f = 1 / Math.tan(e[6] / 2), aspect = e[7]; M.fill(0);
    M[0] = f / aspect; M[5] = f; M[10] = far / (near - far); M[11] = -1; M[14] = near * far / (near - far);
  }
  function mul(O, A, B) { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k]; O[c * 4 + r] = s; } } // column-major, as WGSL reads it
  function nose(ring) { // build 223: where the plane's nose points over the ground (rad, from x to y), from the newest summary: the heading that the shadow's light turns with (render/render.js's shade). NaN while the plane has none: its nose is more than 60 degrees up or down, or it lies on its side or its back
    if (ring.newest < 0) return NaN; const o = FBF.ring.at(ring, ring.newest), f = ring.f, x = f[o + 20], y = f[o + 21], z = f[o + 22], w = f[o + 23], nx = 2 * (x * y - w * z), ny = 1 - 2 * (x * x + z * z); return nx * nx + ny * ny > 0.25 && 1 - 2 * (x * x + y * y) > 0.25 ? Math.atan2(ny, nx) : NaN;
  }
  let up = 0, upTo = 0; const raise = (v) => { upTo = v; }; // raise: the page asks for the picture so many screens higher, while a large card covers its lower part (proc/cardhand.js; Tony, 2026-12-30). The eye stays where it is, and it looks lower
  function lower(e, dt) { up += (upTo - up) * (dt > 0 ? 1 - Math.exp(-dt / 0.09) : 0); if (Math.abs(upTo - up) < 1e-4) up = upTo; if (!up) return; const a = Math.atan(2 * up * Math.tan(FOV / 2)), c = Math.cos(a), s = Math.sin(a), dx = e[3] - e[0], dy = e[4] - e[1], dz = e[5] - e[2], h = Math.sqrt(dx * dx + dy * dy) || 1e-9; const h2 = h * c + dz * s, z2 = dz * c - h * s, m = Math.max(1e-6, h2) / h; e[3] = e[0] + dx * m; e[4] = e[1] + dy * m; e[5] = e[2] + z2; }
  function ahead(t, o) { // where the eye will be in t s of real time, if the plane flies and turns on as it does now: o.e its place, o.turn how much farther round it looks by then (rad). The painter works for there (render/land.js)
    const u = !aim.on ? 0 : guest ? 1 - guest.u : 1, a = u * FBF.rig.ahead(t), c = Math.cos(a), s = Math.sin(a), x = e[0] - pv[0], y = e[1] - pv[1], w = FBF.rig.R.rate, q = w * t, i = Math.abs(q) < 1e-3 ? t : Math.sin(q) / w, j = Math.abs(q) < 1e-3 ? 0.5 * q * t : (1 - Math.cos(q)) / w; // i and j: its way along its course and to its left, on a circle
    o.turn = a; o.e[0] = e[0] + (c - 1) * x - s * y + u * (i * pw[3] - j * pw[4]); o.e[1] = e[1] + s * x + (c - 1) * y + u * (i * pw[4] + j * pw[3]); o.e[2] = e[2] + u * t * pw[5]; return o;
  }
  let guest = null; const visit = (v) => { guest = v; }, half = () => Math.atan(Math.tan(FOV / 2) * Math.min(1, e[7] || 1)), sees = () => [Math.atan(Math.tan(FOV / 2) * (e[7] || 1)), FOV / 2]; // visit: a place in the world that the view goes to, { u, eye, at }: u 0 the plane, 1 wholly there. half: half of the narrower side of what it sees (rad), and sees: half of both, across and up
  function frame(fn, ring) { // the view and projection for this frame: its real time at fn[FN.dt] (s) and the canvas's aspect at fn[FN.aspect]
    const FN = FBF.FN, dtReal = fn[FN.dt], aspect = fn[FN.aspect];
    const fw = fn[FN.follow] > 0.5 ? 1 : 0; // 1: the view is on the plane (a glide)
    if (ring.newest >= 0) {
      const o = FBF.ring.at(ring, ring.newest), f = ring.f; let cut = !st[4];
      for (let s = Math.max(st[10] + 1, ring.newest - 200); s <= ring.newest; s++) { // build 208: the spring takes each step's own place and time, in order
        if (!FBF.ring.has(ring, s)) continue;
        const a = FBF.ring.at(ring, s), gn = ring.u[a + 24], q = fr.raw, jx = f[a + 1] - q[0], jy = f[a + 2] - q[1], jz = f[a + 3] - q[2], set = !st[4] || s === aim.set || jx * jx + jy * jy + jz * jz > CUT * CUT; // a set moves the plane at once, and the view cuts with it (build 241: the page says at which step, so one from less than CUT away is a set too)
        if (!set && gn !== fr.gen) for (let c = 0; c < 3; c++) fr.J[c] += f[a + 1 + c] - q[c] - 0.5 * f[a + 12] * (f[a + 4 + c] + fr.v[c]); // build 241: the pieces changed: what the plane's own motion does not explain is a jump
        for (let c = 0; c < 3; c++) { q[c] = f[a + 1 + c]; fr.v[c] = f[a + 4 + c]; } fr.gen = gn;
        for (let c = 0; c < 3; c++) { const g = f[a + 1 + c] - fr.J[c]; if (set) { A[3 + c] = f[a + 4 + c]; A[c] = g - 2 / WP * A[3 + c]; } else if (f[a + 12] > 0) ease(c, A[6 + c], g, f[a + 12], WP); A[6 + c] = g; }
        if (set) { cut = true; st[4] = 1; }
      }
      st[10] = ring.newest; aim.k = ring.newest;
      const lead = 2 / WP + fn[FN.age]; for (let c = 0; c < 3; c++) st[c] = A[c] + lead * A[3 + c]; // the spring's own lag at a steady speed and the newest summary's age, by the eased velocity: a steady glide stays where the frame shows the plane
      const D = FBF.world.W.glide, gap = f[o + 3] - st[8] + D; // from the floor's picture up to the plane
      st[8] += (f[o + 3] - st[8]) * (cut || gap <= 0 ? 1 : 1 - Math.exp(-dtReal * Math.max(1, D / gap) / FLOOR)); fn[FN.floor] = Math.round(f[o + 1]); fn[FN.floor + 1] = Math.round(f[o + 2]); fn[FN.floor + 2] = st[8];
      st[12] = cut ? 1 : 0; // build 181: a cut, for the rig below
      if (!fw) st[9] = HOME; // M1's world view stands behind home's course
    }
    st[3] += dtReal * 0.2; // the sweep's clock
    aim.cut = fw && aim.on ? 0 : 1; aim.on = fw && ring.newest >= 0 ? 1 : 0; // build 208: the GPU's anchor starts anew at the first frame that follows the plane
    if (fw) { // the following cam: behind the course and SIDE to its left, looking DOWN at the plane, at the distance that stand() finds. Build 181: the crash camera's rig (proc/rig.js) holds the eye
      // there on its springs in a glide, and in a hit it swings, zooms and sweeps round the plane from the hit's own motion, and settles behind the course after it
      const odd = fit[0] !== aspect; if (odd || (pl.Sx && (fit[3] !== pl.Sx.ver || fit[7] !== (FBF.slide ? FBF.slide.shift() : 0))) || fit[11] !== hide.n) { stand(aspect); fr.Jf.set(fr.J); } // build 142: and again when the plane as it stands changes
      if (ring.newest >= 0) {
        const vh = Math.sqrt(A[3] * A[3] + A[4] * A[4]), course = guide ? guide[5] : vh > 1e-6 ? Math.atan2(A[4], A[3]) : st[9], half = Math.min(FOV / 2, Math.atan(Math.tan(FOV / 2) * aspect)); if (vh > 1e-6) st[9] = course;
        sides(aspect, course, dtReal, st[12] > 0.5 || !fr.on || odd); fr.on = true; for (let c = 0; c < 3; c++) { pv[c] = st[c] + fr.W[c]; fr.piv[c] = pv[c]; fr.mid[c] = st[c] + fr.J[c]; } // build 241
        vv[0] = A[3]; vv[1] = A[4]; vv[2] = A[5]; for (let c = 0; c < 3; c++) { if (st[12] > 0.5) pw[3 + c] = 0; else if (dtReal > 0) pw[3 + c] += ((pv[c] - pw[c]) / dtReal - pw[3 + c]) * (1 - Math.exp(-dtReal / 0.1)); pw[c] = pv[c]; } // for ahead: the point that the view stands about in the picture before, and how it goes (m/s of real time)
        Vr = pl.Wn && pl.Wn.mesh && pl.Wn.mesh.mode > 0 && FBF.road ? FBF.world.valleyOf(pl.Wn.Wd || pl.Wn) : null; bore = Vr ? FBF.road.hole(Vr, pv[0], pv[1], pv[2], bore) : null; const gz = pl.Wn ? hz(pv[0], pv[1]) : pl.ground; // build 199: the ground under the plane (the valley's, or home's flat ground)
        const R = FBF.rig.frame(e, pv, course, vh, vv, fr.L, ring, pl.I, dtReal, half, st[12] > 0.5 || !!guide, gz, SIDE, DOWN, SLOW, fn[FN.crashN], fn[FN.crash], fn[FN.pull], pl.Wn ? hz : null, fr.s, fr.off, fit[6], pl.Wn && pl.Wn.wood ? pl.Wn.wood : null, fr.q); // build 182: the crash's count and depth from proc/slowmo.js
        const sx = -Math.sin(R.az) * fr.s, sy = Math.cos(R.az) * fr.s; e[0] += sx; e[3] += sx; e[1] += sy; e[4] += sy; if (bore) FBF.road.hold(Vr, bore, pv, e); // the view's shift to its right that frames the plane between its free sides
      }
    } else { fr.on = false; // M1's world: behind the plane and to its left, looking ahead into the tree's fork, with a gentle sweep that swings 0.45 rad either way
      const az = st[9] - BACK + 0.45 * Math.sin(st[3] * 0.25), tx = 0.5 * st[0], ty = 0.5 * st[1] + 0.3, tz = 0.5 * st[2]; // halfway between the plane and the fork's middle
      e[0] = tx + 2.5 * Math.cos(az); e[1] = ty + 2.5 * Math.sin(az); e[2] = tz + 1.2; e[3] = tx; e[4] = ty; e[5] = tz;
    }
    if (fw && guest && guest.u > 0) for (let c = 0; c < 3; c++) { e[c] += guest.u * (guest.eye[c] - e[c]); e[3 + c] += guest.u * (guest.at[c] - e[3 + c]); } // the view goes to the campfire while the crew sit there (proc/camp.js)
    lower(e, dtReal); e[6] = FOV; e[7] = aspect;
    lookAt(V, e);
    perspective(Pm, e, 0.05, fw ? 4000 : 200); // a cruise sees its floor to the horizon
    mul(vp, Pm, V);
    fn[FN.eye] = e[0]; fn[FN.eye + 1] = e[1]; fn[FN.eye + 2] = e[2]; fn[FN.eye + 3] = e[6]; // for the draw: the eye (the ground's lines fade by it), and at eye + 3 the field of view
    return vp;
  }
  return { need: need, lead: lead, visit: visit, ahead: ahead, raise: raise, cover: cover, half: half, sees: sees, reset: reset, plane: plane, nose: nose, frame: frame, lookAt: lookAt, perspective: perspective, mul: mul, vp: vp, eye: e, at: aim.at, mid: fr.mid, piv: fr.piv, fr: fr, aim: aim, HOME: HOME, CAM: { side: SIDE, down: DOWN, free: FREE, fov: FOV }, fit: fit }; // at (build 198): the plane's middle as the frame draws it, less the jumps of its balance point (build 241). mid: with them, the plane's balance point (the shadow's picture lies about it). piv: the point that the view stands about (the bird camera's window looks at it) // vp and eye: the newest frame's, for a touch to find the plane on the screen (proc/touch.js)
})();
