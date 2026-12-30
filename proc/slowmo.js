// A hit's slow motion (build 181; spec 8.2). Tony, 2026-12-17: "Bring back cinematic eased slomo for the impact. On first contact, calculate if 10 sticks will break. If yes, reduce the timestep
// of the sim to slow time during impact. Ease the timestep smoothly in and out, as the plane crashes through the gap", and on how to decide: "Do a fast approx solve of the one rank and decide
// the slowmo factor down to 15% time if we may lose 15 parts". The clock (proc/clock.js) eases the depth that this module asks for, and the options' bottom pip is the depth's floor.
// Build 182 (Tony at build 181's question: "B.", count only the parts that the hit would cut off the plane, so a crumple gets a lighter slow motion): the guess below is the cut's. Build 181 bought sticks with
// the hit's energy (each at its glue's peel energy), and every tree throw guessed past 15. The text up to "The depth" is build 181's.
// At a hit's first slot (the summary's fastest contact comes in faster than the stop speed, after a slot that held no hit) the fast solve guesses the sticks that the hit breaks, in the cell rank
// that the contact meets (the design's sticks whose middles lie within half a station of the hit joint's station along the span, the rank that the double tap's cut takes):
// - the hit as a mass on a spring: the plane's mass at the contact (its rigid share, 1 / (1/M + |r x n|^2 / I)), its approach, and the contact's stiffness in series with a stick's along its
//   length (wood on bark E a^2 / L, or the ground's, softer by the square of the contact times, as proc/world.js's numbers). Its peak force against one glued end's strength: below it no glue breaks.
// - past it the rank crushes: the hit's energy less what the spring gives back at that force buys sticks in order of their depth from the contact into the plane, each at the energy that its two
//   glued ends hold when their glue reaches its strength (the paper's peel energy per area, strength^2 t / (2 E), over the four sides that grip each end one stick width deep).
// - energy left past the rank's last stick cuts the rank through, and the plane loses the sticks beyond it on the hit's side as well.
// Build 182's cut: the same spring's peak force against the force that the sticks across the rank's side toward the middle hold (each at a glued end's strength in pull). Past it the rank is cut,
// and the parts beyond (sticks, and squares with every corner beyond) over PARTS give the depth. Short of it a crumple: that depth times the hit's energy over the energy that the spring holds at the
// cut's force (hold^2 / (2 k)). The first draft weighed the push against the sticks' hold through PHYS.build.contactTime (2 ms), a time from outside the spring: no tree throw was a cut.
// On the middle line (a nose or a tail) the cut is a plane across the way into the plane, one stick length in. The depth is at most 1 (the bottom pip). The hit holds the depth while its slots keep hitting or breaking, and S.hold after the last of them it
// lets go, and the clock eases the scale back to the top pip. Build 197 (Tony, 2026-12-18: "the slow mo" and the fly-by "separate ends of a double slider", the impact time): S.hold is real s, the
// options' impact time's low end, and its game time is that at the scale of the crash's depth (proc/clock.js's scaleAt). Up to build 196 it was 0.12 s of game time: 0.8 s at the 15% bottom pip,
// and less at a lighter depth
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.slowmo = (function () {
  'use strict';
  const PARTS = 15, HOLD = 20, NONE = 0xFFFFFFFF; // Tony's: 15 lost parts take the slow motion to the bottom pip. And the real s that the depth holds after a hit's last impact or break: Tony's 20 (build 217. Builds 197 to 216:
  // Claude's 0.8)
  const S = { hold: HOLD }; // build 197: the options' impact time sets it
  // Build 326 (Tony, 2026-12-29: "It's really jarring how the speed drops too near trees."): a wing's tip that brushed a tree at 4 m/s took the game to the bottom pip, 13% of its speed, and held it there for the 20 s of the impact time while the plane flew on. The hold is there to show a crash (his calls of builds 145 and 217). Now a plane that flies on lets the slow motion go:
  // once it touched nothing and broke nothing for FREE s of game time, and still has ON of the speed and WHOLE of the mass that it had at the hit (Claude's numbers). The crash camera goes back behind the plane then (proc/rig.js)
  const FREE = 0.1, ON = 0.5, WHOLE = 0.85;
  function make(St) { // the design's stations along the span (as proc/touch.js's cut), each stick's middle, and the glue's numbers
    const xs = Float64Array.from(Array.from(new Set(Array.from({ length: St.n }, (_, i) => Math.round(St.pos[i * 4] * 1e6)))).sort((a, b) => a - b), (v) => v * 1e-6);
    const mid = new Float64Array(St.nS * 3); for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4] * 4, j = St.lnk[k * 4 + 1] * 4; for (let c = 0; c < 3; c++) mid[k * 3 + c] = 0.5 * (St.pos[i + c] + St.pos[j + c]); }
    const B = FBF.PHYS.build, g = B.glue, w = B.stick.width, area = 4 * w * w; // the four sides that grip an end, one stick width deep (Tony's call 1B at build 112)
    const s = g.strength * g.whole, fEnd = s * (area + g.endGrain * w * w), eEnd = s * s * g.t / (2 * g.E) * area; // N: a glued end's strength in pull; J: the energy its glue holds at that strength. Build 230: at a whole joint, as the first end to let go has it
    return { St: St, xs: xs, mid: mid, fEnd: fEnd, eStick: 2 * eEnd, on: 0, until: 0, t: 0, breaks: -1, guess: 0, depth: 0, from: 0, asked: 0, crashes: 0, free: 0, v0: 0, m0: 0, flew: 0, freed: 0, order: new Int32Array(St.nS), dep: new Float64Array(St.nS), last: null }; // from: the first step that counts (a reset's). asked (build 284): the depth that the page asks for before a hit (ask)
  }
  function reset(M, C, s) { M.on = 0; M.until = 0; M.t = 0; M.breaks = -1; M.guess = 0; M.depth = 0; M.last = null; M.asked = 0; M.free = 0; M.flew = 0; M.from = s || 0; if (C) C.goal = 0; } // home, a throw or a set (from step s): no hit holds the slow motion, and the clock eases back to the top pip
  function guess(M, ring, o, Sx, Wn) { // the fast solve of the one rank for the hit in the summary at o: the slow motion's depth. Sx: the plane as it stands (its joints and their rest middle)
    const St = M.St, P = St.pos, f = ring.f, j = ring.u[o + 25], va = f[o + 26]; if (j === NONE || j >= St.n) return 0;
    let Mm = 0, I = 0; const c = Sx ? Sx.c : [0, 0, 0], jm = Sx ? Sx.m : St.jointMass, on = (i) => !Sx || Sx.on[i] === 1, built = (s) => !Sx || (Sx.mrk[s] & 100) === 0, paper = (s) => !Sx || !FBF.energy.bare(Sx.mrk[St.nS + s]); // (build 205: only the parts that stand. The frame holds the parts of every form of the plane)
    for (let i = 0; i < St.n; i++) { if (!on(i)) continue; const w = jm[i], dx = P[i * 4] - c[0], dy = P[i * 4 + 1] - c[1], dz = P[i * 4 + 2] - c[2]; Mm += w; I += w * (dx * dx + dy * dy + dz * dz); }
    I *= 2 / 3; if (!(Mm > 0) || !(I > 0)) return 0; // the inertia about an axis through the middle, as a ball of the same spread (the plane's turn is not known here)
    const rx = f[o + 28] - f[o + 1], ry = f[o + 29] - f[o + 2], rz = f[o + 30] - f[o + 3], nx = f[o + 32], ny = f[o + 33], nz = f[o + 34]; // the contact from the balance point, and its plane's normal
    const cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx, me = 1 / (1 / Mm + (cx * cx + cy * cy + cz * cz) / I); // the plane's mass at the contact along the normal
    const C = FBF.PHYS.build, ks = C.wood * C.stick.width * C.stick.width / C.stick.length, ground = !!Wn && Math.abs(f[o + 30] - FBF.world.heightAt(Wn, f[o + 28], f[o + 29])) < 0.02, kc = ground ? Wn.kgd : ks, k = 1 / (1 / kc + 1 / ks); // the contact's spring in series with a stick's
    const force = va * Math.sqrt(k * me); // its peak force
    const xj = P[j * 4]; let q = 0; while (q + 1 < M.xs.length && M.xs[q + 1] <= xj + 5e-7) q++; // the hit joint's station
    const lo = q > 0 ? 0.5 * (M.xs[q - 1] + M.xs[q]) : -Infinity, hi = q + 1 < M.xs.length ? 0.5 * (M.xs[q] + M.xs[q + 1]) : Infinity, mid = lo < 0 && hi > 0; // its rank, halfway to the stations on either side; mid: the rank on the middle line
    // the cut: on a wing, the rank's side toward the middle (the sticks there carry the rest of the plane past the hit); on the middle line (a nose or a tail), the plane one stick length from the hit joint
    // across the way into the plane. side(p) > 0: beyond the cut, on the hit's side
    let ux = c[0] - P[j * 4], uy = c[1] - P[j * 4 + 1], uz = c[2] - P[j * 4 + 2]; const ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const sgn = xj > 0 ? 1 : -1, b = sgn > 0 ? lo : hi, Ls = C.stick.length;
    const side = mid ? (i) => Ls - ((P[i * 4] - P[j * 4]) * ux + (P[i * 4 + 1] - P[j * 4 + 1]) * uy + (P[i * 4 + 2] - P[j * 4 + 2]) * uz) : (i) => sgn * (P[i * 4] - b);
    let cross = 0, beyond = 0; const lnk = St.lnk;
    for (let s = 0; s < St.nS; s++) { const a = lnk[s * 4], e = lnk[s * 4 + 1]; if (!built(s) || !on(a) || !on(e)) continue; const sa = side(a), se = side(e); if (sa * se < 0) cross++; else if (sa > 0 && se > 0) beyond++; }
    for (let s = 0; s < St.nQ; s++) { let all = paper(s); for (let t = 0; t < 4 && all; t++) { const a = St.sq[s * 8 + t]; if (!on(a) || !(side(a) > 0)) all = false; } if (all) beyond++; } // a paper square goes with the cut part when all its corners do
    const hold = cross * M.fEnd, cut = force > M.fEnd && force > hold; // the force that the sticks across the cut hold, each at a glued end's strength in pull, against the same spring's peak force
    const eHit = 0.5 * me * va * va, eCut = hold * hold / (2 * k); // J: the hit's energy, and the energy that the same spring holds at the cut's force (a peak force F stores F^2 / (2 k))
    const share = Math.min(1, beyond / PARTS), depth = force <= M.fEnd ? 0 : cut ? share : share * eHit / Math.max(eCut, 1e-12); // no glue breaks: none; a cut: the parts beyond it (15 for the bottom pip); a crumple: that share times the hit's energy over the cut's
    M.last = { joint: j, approach: va, mass: me, force: force, ground: ground, energy: eHit, eCut: eCut, hold: hold, cross: cross, beyond: beyond, cut: cut, mid: mid, depth: depth };
    return depth;
  }
  function look(M, ring, s, C, Sx, Wn, help) { // step s's summary, in order (main.js's answer): a hit's first slot sets the depth that the clock eases to, and its last lets it go. help: the crew frees the plane from a tree (proc/snag.js). The crash is over then, so the slow motion lets go, and the string that draws the plane through the wood starts none
    if (s < M.from) return; // a summary from before the reset
    const o = FBF.ring.at(ring, s), f = ring.f, u = ring.u, fl = u[o + 14], hold = (fl & FBF.LAYOUT.flag.hold) !== 0, br = u[o + 13] >>> 8; // br: the breaks' count of the plane's own (the broken glued ends, plus 4096 for each snapped stick). Build 208: up to 207 it was the count of all, and a lost part that broke up on the ground held the slow motion while the plane flew on
    M.t += f[o + 12];
    const hit = !help && u[o + 25] !== NONE && f[o + 26] > FBF.PHYS.course.stopSpeed && !hold, broke = M.breaks >= 0 && br !== M.breaks; M.breaks = br;
    const V = Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]); M.free = hit || broke || (fl & FBF.LAYOUT.flag.touch) !== 0 ? 0 : M.free + f[o + 12];
    if (hit && !M.on) { const d = guess(M, ring, o, Sx, Wn); M.guess = d; if (d > 0) { M.v0 = V; M.m0 = f[o]; M.flew = 0; M.on = 1; M.depth = d; M.until = M.t + S.hold * FBF.clock.scaleAt(C, d); M.crashes++; if (d > C.goal) C.goal = d; } } // M.crashes: one more crash, for the camera (proc/rig.js)
    else if (M.on && (hit || broke)) M.until = M.t + S.hold * FBF.clock.scaleAt(C, M.depth); // the hold's real s as game time at the depth's scale
    const flew = M.on && M.free > FREE && V > ON * M.v0 && f[o] > WHOLE * M.m0; if (flew) M.freed++; if (flew || help) M.flew = 1; // freed: how often, for the numbers to copy; (for the camera: proc/main.js's fn[FN.crash])
    if (M.on && (help || flew || M.t > M.until)) { M.on = 0; M.depth = 0; C.goal = M.asked; }
  }
  function ask(M, C, x) { // build 284: the page slows time to the scale x before a hit (proc/jump.js), between the two pips, and 0 lets go. A hit's own depth holds beside it
    const t = FBF.clock.top(C), b = Math.min(C.bottom, t), d = x > 0 && x < t && b < t ? Math.min(1, Math.log(x / t) / Math.log(b / t)) : 0; M.asked = d; C.goal = Math.max(M.on ? M.depth : 0, d); }
  return { make: make, reset: reset, look: look, guess: guess, ask: ask, PARTS: PARTS, HOLD: HOLD, FREE: FREE, S: S };
})();
