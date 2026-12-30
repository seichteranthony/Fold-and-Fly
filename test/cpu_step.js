// M1's step on the CPU in f64: the same algorithm as the GPU's step (particle/*.wgsl) and as tools/frame_lab.py's slot. It checks
// the GPU in the accept test, and the lab's numbers in node (test/unit.js). Not game code: the game steps on the GPU only.
// Every slot runs by BDF2 (Tony's call B at build 118): a0 x+ + a1 x + a2 x- = dt v+, the same for v, with w = dt / dt- (the slot's time
// over the slot's before), and BDF2 restarts wherever the slot's time changes, so w is 1. In a world (proc/world.js: the ground and the
// tree's capsules) each slot also has gravity in its pull and contacts: a joint's planes (up to 3) and a stick's point between its joints
// (one), found on the slot's implicit Euler move. A contact coming in faster than the stop speed makes the slot an impact's, h / 2^j, the
// longest in which each approaching contact moves at most its height over its plane, or one margin within the margin (build 122).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.cpuStep = (function () {
  'use strict';
  const SV = FBF.SOLVE, EN = FBF.energy, PRESS = 256, QUIET = 8; // PRESS: the most pressed points a slot stops (particle/frame.wgsl's press holds a list of 256). QUIET (build 385): frame.wgsl's: so many slots with no contact before a step that is ready for a hit takes one round
  function make(St, W) { // a structure's state at rest, and the scratch the step uses; W: the world (world(St)), or none
    const n = St.n, NA = FBF.frame.loss.arms.length, B = FBF.blocks.of(St), O = { St: St, B: B, bm: FBF.blocks.room(B), out: new Uint8Array(n), W: W || null, ct: null, kind: 0, kindp: 0, dtp: 1 / FBF.TIME.rate, n: n, x: new Float64Array(3 * n), v: new Float64Array(3 * n), xm: new Float64Array(3 * n), vm: new Float64Array(3 * n), gs: new Float64Array(7 * NA * St.nS), gsm: new Float64Array(7 * NA * St.nS), gst: new Float64Array(7 * NA * St.nS), ghNow: true, caught: false, quiet: 0, q: new Float64Array(4 * n), w: new Float64Array(3 * n), y: new Float64Array(3 * n), qy: new Float64Array(4 * n), xc: new Float64Array(3 * n), qc: new Float64Array(4 * n), xt: new Float64Array(3 * n), qt: new Float64Array(4 * n), dm: new Float64Array(3 * n), xh: new Float64Array(3 * n), airC: null, g: new Float64Array(6 * n), dz: new Float64Array(6 * n), m: St.jointMass.slice(), L: EN.make(), trace: [], qm: new Float64Array(4 * n), rl: 0, gl: { e: new Float64Array(6 * St.nS), tau: new Float64Array(St.nS), u0: new Float64Array(St.nL), wp: new Float64Array(St.nL), on: new Uint8Array(St.nL), f: 1, share: new Float64Array(St.nT).fill(1) }, brk: new Uint16Array(St.nS + St.nQ), pap: new Float64Array(PP * St.nQ), pc: null }; // pap: each square's flap (build 148: paper below). brk: each stick's breaks (bit 0 end i, bit 1 end j, bit 2 snapped), then each square's peeled edges (bit e: edge e; bit 4 + e with it when a band let the edge go). gl.share: each tie's share of its square for the slot
    { const m = new Map(); for (let k = 0; k < B.ns; k++) m.set(B.tab[B.at.slot + 2 * k] * B.nb + B.tab[B.at.slot + 2 * k + 1], k); O.placeOf = (a, b) => { const v = m.get(a * B.nb + b); return v === undefined ? -1 : v; }; } // build 227: the place of the matrix between two blocks, the earlier one first
    O.ys = new Float64Array(3 * n); // build 180: the end of the slot's free move, on which its contacts were searched (touch, and again after each round with the solve's own move)
    O.jb = new Uint8Array(n); O.thru = new Uint8Array(n); // build 230: each joint's count of ends that let go, and 1 when it holds no paper (glueJ)
    O.poff = new Uint8Array(St.nQ); O.poffN = 0; // build 192: each square's paper flag (over), and their count
    O.cnt = new Uint32Array(St.nS + St.nQ); O.vane = O.cnt.subarray(St.nS); /* build 262: the squares' own counts, with their materials (proc/loot.js) */ O.over = 0; // build 190: each part's count of builds (particle/frame.wgsl's mrk after the marks), whose dice it rolls (Tony, 2026-12-16, 21:41), and the overspeed's charge in us (pcs's header + 8). Home keeps the counts
    O.rk = new Float64Array(RKN * RKW); // build 243: the raven's stones (rocks)
    O.gone = new Uint8Array(n); // build 152: 1 for each joint of a part that left the step (particle/frame.wgsl's pieL, and pcs's last region). The step holds it where it is
    O.und = new Float64Array(n); O.unN = new Uint8Array(n); O.sink = new Float64Array(n); // sink (build 212): how far the ground bends each leg at the slot's end (m, straight up): the draw lifts its wheel or pin by it. Build 208: 1 for a joint that the spider built and that still stands under the ground, as the slot starts and as its contacts found it (trn's w on the GPU)
    const mm = new Float64Array(n); O.pc = { lab: new Uint32Array(n), main: 0, count: 1, cnt: [0, 0, 0], run: false, gen: 0, sa: new Uint32Array(n), sb: new Uint32Array(n), mass: new Float64Array(n), of: new Uint8Array(n), mm: mm, mo: { n: n, m: mm } }; // the pieces as the step reads them (build 138): each joint's piece as the last finished search left it, the plane, the count,
    // the breaks' counts when the search last started, the search's two sets of labels, each piece's mass, and one piece's masses for its fit. B (build 227): the coarse correction's fixed blocks (proc/blocks.js), and bm the room for their solve
    reset(O);
    return O;
  }
  function reset(O) { // at rest, unturned, still, with the same history: the slot before a step of h
    const St = O.St; O.ct = null; O.ghNow = true; O.caught = false; O.quiet = 0; O.dtp = 1 / FBF.TIME.rate; O.kindp = 0; if (O.brk) O.brk.fill(0); if (O.pap) O.pap.fill(0); O.rk.fill(0); O.over = 0; O.poff.fill(0); O.poffN = 0; // build 190: home empties the overspeed's charge (pieH), and keeps the counts of builds. Build 192: and no paper's flag
    O.pc.lab.fill(0); O.pc.main = 0; O.pc.count = 1; O.pc.cnt = [0, 0, 0]; O.pc.run = false; O.pc.gen = 0; O.gone.fill(0); // one piece, no search ended since home, and no part gone
    if (O.home) { const H = O.home.img; O.brk.set(H.mrk); O.pc.lab.set(H.lab); O.gone.set(H.gone); O.pc.main = H.main; O.pc.count = H.count; O.pc.cnt = H.cnt.slice(); } // build 156 (particle/frame.wgsl's pre and pieH with the engine's hom): home makes the growth's image, the plane as built (proc/grown.js)
    O.und.fill(0); if (!O.rest0) O.rest0 = new Uint8Array(St.nS + St.nQ); for (let t = 0; t < St.nT; t++) O.gl.share[t] = EN.share(St, O.rest0, St.nS + t); // each tie's share with no break: 1, or a half on a flap's strip
    if (!O.er) O.er = new Float64Array(St.nS * 6); setFlap(O, null); // each stick end's rest direction, with no flap bent
    for (let i = 0; i < O.n; i++) { for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = St.pos[i * 4 + c]; O.v[i * 3 + c] = 0; O.xm[i * 3 + c] = O.x[i * 3 + c]; O.vm[i * 3 + c] = 0; O.w[i * 3 + c] = 0; } O.q[i * 4] = 0; O.q[i * 4 + 1] = 0; O.q[i * 4 + 2] = 0; O.q[i * 4 + 3] = 1; }
    O.m.set(St.jointMass); if (O.brk) FBF.frame.masses(St, O.brk, O.m, O.vane); // build 170 (particle/frame.wgsl's pre, then masJ): the design's masses, then each joint's from the parts that home's image holds
  }
  function home(O, set) { // build 156: home, or a set, as particle/frame.wgsl's pre makes it. set { v, q, c }: every joint at the pose (the turn q, then the shift c) and at the velocity v, as if it had
    // always moved so (a cruise's start); without it the plane at rest. A joint that home's image holds as not built stands still where the pose puts it
    reset(O);
    if (!set) return;
    const n = O.n, h = 1 / FBF.TIME.rate, P = O.St.pos, R = new Float64Array(9); qToM(set.q, 0, R, 0);
    for (let i = 0; i < n; i++) {
      const g = O.gone[i];
      for (let c = 0; c < 3; c++) { const x = set.c[c] + R[c * 3] * P[i * 4] + R[c * 3 + 1] * P[i * 4 + 1] + R[c * 3 + 2] * P[i * 4 + 2], v = g ? 0 : set.v[c]; O.x[i * 3 + c] = x; O.v[i * 3 + c] = v; O.vm[i * 3 + c] = v; O.xm[i * 3 + c] = x - h * v; O.w[i * 3 + c] = 0; }
      for (let c = 0; c < 4; c++) O.q[i * 4 + c] = set.q[c];
    }
    O.dtp = h; O.kindp = 0; O.ghNow = true; O.caught = false; O.quiet = 0;
  }
  // ---- quaternions (x, y, z, w) ----
  function qmul(a, ao, b, bo, out, oo) {
    const ax = a[ao], ay = a[ao + 1], az = a[ao + 2], aw = a[ao + 3], bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
    out[oo] = aw * bx + ax * bw + ay * bz - az * by; out[oo + 1] = aw * by - ax * bz + ay * bw + az * bx; out[oo + 2] = aw * bz + ax * by - ay * bx + az * bw; out[oo + 3] = aw * bw - ax * bx - ay * by - az * bz;
  }
  function qexp(rx, ry, rz, out, oo) { // the turn r (a rotation vector) as a quaternion
    const th = Math.sqrt(rx * rx + ry * ry + rz * rz), s = th > 1e-12 ? Math.sin(th / 2) / th : 0.5 - th * th / 48;
    out[oo] = s * rx; out[oo + 1] = s * ry; out[oo + 2] = s * rz; out[oo + 3] = Math.cos(th / 2);
  }
  function qlog(a, ao, b, bo, out, oo) { // the turn from b to a, as a rotation vector: a conj(b), w >= 0
    let dx = -a[ao + 3] * b[bo] + a[ao] * b[bo + 3] - a[ao + 1] * b[bo + 2] + a[ao + 2] * b[bo + 1], dy = -a[ao + 3] * b[bo + 1] + a[ao] * b[bo + 2] + a[ao + 1] * b[bo + 3] - a[ao + 2] * b[bo], dz = -a[ao + 3] * b[bo + 2] - a[ao] * b[bo + 1] + a[ao + 1] * b[bo] + a[ao + 2] * b[bo + 3], dw = a[ao + 3] * b[bo + 3] + a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2];
    if (dw < 0) { dx = -dx; dy = -dy; dz = -dz; dw = -dw; }
    const sn = Math.sqrt(dx * dx + dy * dy + dz * dz), f = sn > 1e-300 ? 2 * Math.atan2(sn, dw) / sn : 2;
    out[oo] = f * dx; out[oo + 1] = f * dy; out[oo + 2] = f * dz;
  }
  function qnorm(q, o) { const l = Math.sqrt(q[o] * q[o] + q[o + 1] * q[o + 1] + q[o + 2] * q[o + 2] + q[o + 3] * q[o + 3]); q[o] /= l; q[o + 1] /= l; q[o + 2] /= l; q[o + 3] /= l; }
  function qToM(q, o, M, mo) {
    const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3];
    M[mo] = 1 - 2 * (y * y + z * z); M[mo + 1] = 2 * (x * y - w * z); M[mo + 2] = 2 * (x * z + w * y);
    M[mo + 3] = 2 * (x * y + w * z); M[mo + 4] = 1 - 2 * (x * x + z * z); M[mo + 5] = 2 * (y * z - w * x);
    M[mo + 6] = 2 * (x * z - w * y); M[mo + 7] = 2 * (y * z + w * x); M[mo + 8] = 1 - 2 * (x * x + y * y);
  }
  const NJ = new Float64Array(16), VJ = new Float64Array(16);
  function bestTurn(C, q, qo) { // the turn R that brings x' closest to y' for C = sum y' x'^T (it makes tr(R^T C) largest): Horn's quaternion, by Jacobi sweeps on his 4 by 4 matrix
    const N = NJ, V = VJ;
    N[0] = C[0] + C[4] + C[8]; N[1] = C[7] - C[5]; N[2] = C[2] - C[6]; N[3] = C[3] - C[1];
    N[5] = C[0] - C[4] - C[8]; N[6] = C[3] + C[1]; N[7] = C[2] + C[6]; N[10] = -C[0] + C[4] - C[8]; N[11] = C[7] + C[5]; N[15] = -C[0] - C[4] + C[8];
    N[4] = N[1]; N[8] = N[2]; N[12] = N[3]; N[9] = N[6]; N[13] = N[7]; N[14] = N[11];
    V.fill(0); V[0] = V[5] = V[10] = V[15] = 1;
    for (let sw = 0; sw < 8; sw++) for (let p = 0; p < 3; p++) for (let r = p + 1; r < 4; r++) {
      const apr = N[p * 4 + r]; if (apr === 0) continue;
      const th = (N[r * 4 + r] - N[p * 4 + p]) / (2 * apr), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < 4; k++) { const akp = N[k * 4 + p], akr = N[k * 4 + r]; N[k * 4 + p] = c * akp - s * akr; N[k * 4 + r] = s * akp + c * akr; }
      for (let k = 0; k < 4; k++) { const apk = N[p * 4 + k], ark = N[r * 4 + k]; N[p * 4 + k] = c * apk - s * ark; N[r * 4 + k] = s * apk + c * ark; }
      for (let k = 0; k < 4; k++) { const vkp = V[k * 4 + p], vkr = V[k * 4 + r]; V[k * 4 + p] = c * vkp - s * vkr; V[k * 4 + r] = s * vkp + c * vkr; }
    }
    let b = 0; for (let k = 1; k < 4; k++) if (N[k * 5] > N[b * 5]) b = k;
    const sg = V[b] < 0 ? -1 : 1; // Horn's (w, x, y, z), as (x, y, z, w) with w >= 0
    q[qo] = sg * V[4 + b]; q[qo + 1] = sg * V[8 + b]; q[qo + 2] = sg * V[12 + b]; q[qo + 3] = sg * V[b]; qnorm(q, qo);
  }
  const Cm = new Float64Array(9), qtmp = new Float64Array(4), Rm = new Float64Array(9);
  const LEAN = 1e-8; // build 239 (particle/frame.wgsl's fitP): how strongly a part's own fit leans to no turn (m^2, against its joints' places about their middle). A lone joint and a rod fit their places with any turn, or with any about the rod. The rounding chose one, and it broke what glue still held the joint
  function fit(O, x, y, F, lean) { // the shift and turn that carry the shape x closest to y, mass-weighted: F = [cx, cy, R (9), qR (4)]
    let mt = 0; const n = O.n, m = O.m; let cx0 = 0, cx1 = 0, cx2 = 0, cy0 = 0, cy1 = 0, cy2 = 0;
    for (let i = 0; i < n; i++) { mt += m[i]; cx0 += m[i] * x[i * 3]; cx1 += m[i] * x[i * 3 + 1]; cx2 += m[i] * x[i * 3 + 2]; cy0 += m[i] * y[i * 3]; cy1 += m[i] * y[i * 3 + 1]; cy2 += m[i] * y[i * 3 + 2]; }
    cx0 /= mt; cx1 /= mt; cx2 /= mt; cy0 /= mt; cy1 /= mt; cy2 /= mt;
    Cm.fill(0);
    for (let i = 0; i < n; i++) { const a = [y[i * 3] - cy0, y[i * 3 + 1] - cy1, y[i * 3 + 2] - cy2], b = [x[i * 3] - cx0, x[i * 3 + 1] - cx1, x[i * 3 + 2] - cx2]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Cm[r * 3 + c] += m[i] * a[r] * b[c]; }
    if (lean) for (let c = 0; c < 3; c++) Cm[c * 4] += lean * mt;
    bestTurn(Cm, F, 15); qToM(F, 15, F, 6);
    F[0] = cx0; F[1] = cx1; F[2] = cx2; F[3] = cy0; F[4] = cy1; F[5] = cy2;
  }
  function pieces(St, brk, mass) { // the pieces (spec 5.4, build 137; particle/frame.wgsl's search is checked against this): each joint's piece is the least joint of the joints it still holds to, through
    // live links (a stick until it snaps or severs, a paper tie while it holds any share of its square's field). The plane is the piece with the most mass, the lowest joint first where two
    // weigh the same. brk: each stick's breaks, then each square's peeled edges, or none for the whole plane. mass: each joint's
    const n = St.n, par = new Int32Array(n), lab = new Int32Array(n), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    for (let i = 0; i < n; i++) par[i] = i;
    if (brk) { for (let k = 0; k < St.nL; k++) { if (k < St.nS ? (brk[k] & 36) !== 0 : !FBF.energy.joins(St, brk, k)) continue; const a = find(St.lnk[k * 4]), b = find(St.lnk[k * 4 + 1]); if (a < b) par[b] = a; else if (b < a) par[a] = b; } } // the lower joint stays the root
    else par.fill(0);
    const ms = new Float64Array(n); let main = 0, count = 0;
    for (let i = 0; i < n; i++) { lab[i] = find(i); ms[lab[i]] += mass[i]; }
    for (let i = 0; i < n; i++) if (lab[i] === i) { count++; if (ms[i] > ms[main]) main = i; } // joint 0 is its own piece's least joint, so the count starts there
    return { lab: lab, main: main, count: count, mass: ms };
  }
  function pieceCounts(O) { // the summary's counts of breaks (particle/frame.wgsl's sum1): the broken glued ends plus 4096 for each snapped stick, the peeled paper edges, the severed sticks
    const St = O.St, b = O.brk; let a = 0, p = 0, v = 0;
    for (let k = 0; k < St.nS; k++) { const m = b[k]; a += (m & 1) + ((m >> 1) & 1) + ((m & 4) ? 4096 : 0); if (m & 32) v++; }
    for (let q = 0; q < St.nQ; q++) { const m = b[St.nS + q] & 15 & ~(b[St.nS + q] >> 4); p += (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1); if (b[St.nS + q] & EN.SPLIT) a += 4096; } // build 148: an edge that a band let go (bit 4 + e) is not in the count: it changes no link's hold. Build 221: a stick across that let go counts as a snapped stick
    return [a, p, v];
  }
  function searchStep(O) { // one step of the pieces' search, as the GPU runs it after each step's summary (particle/frame.wgsl's pieA to pieE). It starts when the breaks' counts change. In each of
    // four rounds, every joint takes the least label over its live links, and then that label's own label, all from the round before. When the fourth round changes no label, the labels become
    // the pieces, and the plane is the piece with the most mass (the lowest joint first where two weigh the same) of the pieces that hold a joint of the old plane (build 143). The step reads the
    // pieces as the last finished search left them
    const pc = O.pc, St = O.St, n = O.n, brk = O.brk, c = pieceCounts(O); let first = false, ch = 0;
    if (c[0] !== pc.cnt[0] || c[1] !== pc.cnt[1] || c[2] !== pc.cnt[2]) { pc.run = true; first = true; pc.cnt = c; }
    if (!pc.run) return;
    const live = (k) => (k < St.nS ? ((brk[k] & EN.FREE) === 0 || (brk[k] & 39) === 0) && ((brk[k] & 36) === 0 || webbed(O, brk[k])) : EN.joins(St, brk, k)); // (build 231: a web joins what it holds. Build 239: a stick that is free holds nothing)
    for (let r = 0; r < 4; r++) {
      const a = pc.sa, b = pc.sb; ch = 0;
      for (let i = 0; i < n; i++) { let m = first ? i : a[i]; for (let e = St.inc[i]; e < St.inc[i + 1]; e++) { const k = St.inc[e] >> 1, o = St.lnk[k * 4 + ((St.inc[e] & 1) ? 0 : 1)]; if (live(k)) m = Math.min(m, first ? o : a[o]); } m = Math.min(m, first ? m : a[m]); b[i] = m; if (m !== (first ? i : a[i])) ch++; }
      pc.sa = b; pc.sb = a; first = false;
    }
    if (ch) return;
    pc.of.fill(0); for (let i = 0; i < n; i++) if (pc.lab[i] === pc.main) pc.of[pc.sa[i]] = 1; // build 143 (particle/frame.wgsl's pieM): a new piece that holds a joint of the old plane
    pc.lab.set(pc.sa); pc.mass.fill(0); pc.count = 0; pc.run = false; pc.gen++; // build 142: the pieces' generation (particle/frame.wgsl's pieE)
    if (O.gone) for (let i = 0; i < n; i++) { // build 158 (particle/frame.wgsl's pieG): a joint that is a piece of its own with no built stick is gone from this step on, where it stands. A take leaves such a joint (takePart)
      if (O.gone[i] || pc.lab[i] !== i) continue;
      let held = false; for (let e = St.inc[i]; e < St.inc[i + 1] && !held; e++) { const k = St.inc[e] >> 1; if (k < St.nS && (brk[k] & 64) === 0) held = true; }
      if (!held) { O.gone[i] = 1; for (let c = 0; c < 3; c++) { O.v[i * 3 + c] = 0; O.vm[i * 3 + c] = 0; O.xm[i * 3 + c] = O.x[i * 3 + c]; O.w[i * 3 + c] = 0; } }
    }
    for (let i = 0; i < n; i++) pc.mass[pc.lab[i]] += O.m[i];
    let best = -1; for (let i = 0; i < n; i++) if (pc.lab[i] === i) { pc.count++; if (pc.of[i] && (best < 0 || pc.mass[i] > pc.mass[best])) best = i; } // the heaviest of the old plane's pieces, the lowest joint first
    pc.main = best;
  }
  function settle(O) { let t = 0; do { searchStep(O); t++; } while (O.pc.run && t < 64); return t; } // the search to its end, for breaks set by hand: the steps it took
  function fitCarry(O, x, q, y, xo, qo) { // each piece carried by its own rigid move toward y (build 138): the shift and the turn that fit its own joints (the GPU: fitA and fitB for the plane, fitP for every other piece)
    const pc = O.pc, n = O.n;
    for (let r = 0; r < n; r++) { if (pc.lab[r] !== r) continue;
      if (O.gone[r]) { for (let i = r; i < n; i++) if (pc.lab[i] === r) { for (let c = 0; c < 3; c++) xo[i * 3 + c] = x[i * 3 + c]; for (let c = 0; c < 4; c++) qo[i * 4 + c] = q[i * 4 + c]; } continue; } // build 152: a part that left has no fit (fitP starts no thread for it), and its joints' carry is no move and no turn (fitC)
      for (let i = 0; i < n; i++) pc.mm[i] = pc.lab[i] === r ? O.m[i] : 0; fit(pc.mo, x, y, F, r === pc.main ? 0 : LEAN); carry(O, x, q, F, xo, qo, pc.lab, r); }
  }
  function carry(O, x, q, F, xo, qo, lab, r) { // the shape x and its turns q, carried by the rigid move F: the joints of piece r
    for (let i = 0; i < O.n; i++) {
      if (lab[i] !== r) continue;
      const a = x[i * 3] - F[0], b = x[i * 3 + 1] - F[1], c = x[i * 3 + 2] - F[2];
      xo[i * 3] = F[3] + F[6] * a + F[7] * b + F[8] * c; xo[i * 3 + 1] = F[4] + F[9] * a + F[10] * b + F[11] * c; xo[i * 3 + 2] = F[5] + F[12] * a + F[13] * b + F[14] * c;
      qmul(F, 15, q, i * 4, qo, i * 4); qnorm(qo, i * 4);
    }
  }
  const bn = new Float64Array(7), bm = new Float64Array(7), bq = new Float64Array(7), cq = new Float64Array(4), bv = new Float64Array(3);
  function bends(St, k, x, q, out, er) { // stick k's glued ends' bends in their joints' turned frames, b = e0 - R(q)^T e, and its twist: out = (b_i, b_j, tau). er: each end's rest direction in
    // this slot, 6 a stick (O.er: a flap's spar takes its root end's turned by the flap's angle, build 132), or none for the stick's own at both ends
    const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], r0 = St.e64[k * 3], r1 = St.e64[k * 3 + 1], r2 = St.e64[k * 3 + 2];
    const dx = x[j * 3] - x[i * 3], dy = x[j * 3 + 1] - x[i * 3 + 1], dz = x[j * 3 + 2] - x[i * 3 + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz);
    for (let end = 0; end < 2; end++) { const E = end === 0 ? i : j; cq[0] = -q[E * 4]; cq[1] = -q[E * 4 + 1]; cq[2] = -q[E * 4 + 2]; cq[3] = q[E * 4 + 3]; EN.rot(cq, 0, dx / l, dy / l, dz / l, bv, 0); const o = k * 6 + end * 3; out[end * 3] = (er ? er[o] : r0) - bv[0]; out[end * 3 + 1] = (er ? er[o + 1] : r1) - bv[1]; out[end * 3 + 2] = (er ? er[o + 2] : r2) - bv[2]; }
    const ax = q[i * 4], ay = q[i * 4 + 1], az = q[i * 4 + 2], aw = q[i * 4 + 3], bx = q[j * 4], by = q[j * 4 + 1], bz = q[j * 4 + 2], bw = q[j * 4 + 3]; // conj(q_i) q_j, w >= 0, as in the link's twist
    let rw = aw * bw + ax * bx + ay * by + az * bz, rx = aw * bx - ax * bw - ay * bz + az * by, ry = aw * by + ax * bz - ay * bw - az * bx, rz = aw * bz - ax * by + ay * bx - az * bw;
    if (rw < 0) { rw = -rw; rx = -rx; ry = -ry; rz = -rz; }
    out[6] = 2 * Math.atan2(rx * r0 + ry * r1 + rz * r2, rw);
  }
  function setFlap(O, a) { // the slot's flaps (build 132, particle/frame.wgsl's flapEnds): each stick end's rest direction is the stick's own, and a flap's spar takes its root end's turned about the
    // crease by its angle. a: the four surfaces' angles (the wing's left, the wing's right, the tail's, the fins', in rad) and (build 205) the split between the wing's halves (bays; none: 0), or none for flat strips. As the step's inputs carry them:
    // cos a - 1 and sin a in single precision for each of the five groups (FBF.FLAP.words)
    const St = O.St, er = O.er, e = St.e64, fl = St.flap;
    for (let k = 0; k < St.nS; k++) for (let c = 0; c < 3; c++) { er[k * 6 + c] = e[k * 3 + c]; er[k * 6 + 3 + c] = e[k * 3 + c]; }
    if (!a || !fl) return;
    const rib = FBF.FLAP.words(a, 0, fw, 0, a[4]);
    for (let f = 0; f < fl.n; f++) {
      const k = fl.stick[f], g = FBF.FLAP.pair(fl.g[f], fl.rib[f], rib), cm = fw[g * 2], sn = fw[g * 2 + 1], ax = fl.axis[f], o = k * 6 + fl.end[f] * 3, e0 = e[k * 3], e1 = e[k * 3 + 1], e2 = e[k * 3 + 2];
      er[o] = e0 + e0 * cm + (ax[1] * e2 - ax[2] * e1) * sn; er[o + 1] = e1 + e1 * cm + (ax[2] * e0 - ax[0] * e2) * sn; er[o + 2] = e2 + e2 * cm + (ax[0] * e1 - ax[1] * e0) * sn; // the crease is square to the spar
    }
  }
  const fw = new Float32Array(10);
  function flapJoin(St, k, oEnd, r0, ang) { // build 168 (particle/frame.wgsl's flapJoin): a flap spar's join takes its flap's angle in the slot. setFlap turns the rest way at the spar's root end about the
    // crease. So a new tip stands along that turned way from its root, and its turn is the root's turned by the same angle: no bend at either end. A new root stands along the tip's own way, and
    // its turn is the tip's turned back. oEnd: the stick's end on the plane (0: its first joint, 1: its second). ang: the four surfaces' angles (rad), or none for flat strips. Returns the rest
    // way from the end on the plane to the new joint and the turn from that end's joint to the new one (null: none). Build 167's growth flights: a new fin spar stood straight out from its
    // root while the fins stood at 10 degrees, so its root end started with a bend of 10 degrees and cracked at once (a glued end cracks at 1.6)
    const f = St.flapOf ? St.flapOf[k] : -1; if (f < 0 || !ang) return { r: r0, q: null };
    const rib = FBF.FLAP.words(ang, 0, fw, 0, ang[4]), fl = St.flap, g = FBF.FLAP.pair(fl.g[f], fl.rib[f], rib), cm = fw[g * 2], sn = fw[g * 2 + 1], ax = fl.axis[f], c2 = Math.sqrt(Math.max(0, 1 + 0.5 * cm)), sh = 0.5 * sn / Math.max(c2, 1e-6); // cos and sin of half the angle
    if (fl.end[f] === oEnd) return { r: [r0[0] + cm * r0[0] + (ax[1] * r0[2] - ax[2] * r0[1]) * sn, r0[1] + cm * r0[1] + (ax[2] * r0[0] - ax[0] * r0[2]) * sn, r0[2] + cm * r0[2] + (ax[0] * r0[1] - ax[1] * r0[0]) * sn], q: [sh * ax[0], sh * ax[1], sh * ax[2], c2] };
    return { r: r0, q: [-sh * ax[0], -sh * ax[1], -sh * ax[2], c2] };
  }
  function bdf(dt, dp) { const w = dt / dp; return { w: w, a0: (1 + 2 * w) / (1 + w), a1: -(1 + w), a2: w * w / (1 + w) }; } // variable-step BDF2's weights for a slot of dt after one of dp: a0 x+ + a1 x + a2 x- = dt v+ (w = 1: 3/2, -2, 1/2)
  const EULER = { w: 1, a0: 1, a1: -1, a2: 0 }; // build 175: implicit Euler's weights in the same form, x+ - x = dt v+, for a slot of h that touches: hh = dt, and no history
  // ---- the spider's webs in the air (build 231; Tony, 2026-12-24, 22:11: "Rather than webbing the whole plane, the spider webs and fixes the largest near chunk. There was a prototype with spec in build 94."). ----
  // Build 94 ran a web along each broken member of a loose part and reeled it in. Here each damaged stick with a joint in the chunk's box (in the design) gets the mark WEB (putWebs; particle/frame.wgsl's webS), and in the link's law the web takes the place of its tack and its push (proc/energy.js's web): it holds
  // its two joints at a length that comes near the stick's own at a set speed (glueRest). It pulls on both alike, so it does not push the plane, and the solve holds it against the air's load. Build 235: on the ground too, while the float carries the plane
  const webbed = (O, m) => (m & (EN.WEB | 64)) === EN.WEB; // does a web hold a stick with the mark m in this slot
  function inBox(St, j, b) { if (b === null) return false; const P = St.pos, o = j * 4; for (let c = 0; c < 3; c++) if (P[o + c] < Math.fround(b[c]) || P[o + c] > Math.fround(b[4 + c])) return false; return true; } // b: the box, its low corner, 0, its high corner, 1 while she works on it (the step's words 84 to 91)
  function putWebs(O, b, float) { // at the step's start, while she works on a chunk, and in each step in which the float carries the plane: a web on each damaged stick that has none and whose joints stand within reach of its length: in the air with a joint in the box b (or none: no box). The pieces' search starts again when it changed a mark, since a web holds what broke off
    // Build 239 (Tony, 2026-12-25, 12:59: "you start at the famage closest to the fuselage and each segment pulls the outer in without breaking cause it's rigged with webs"): while the float carries the plane each damaged stick has a web, and it holds the stick as it stands (webRest), so all that hangs on cracks is one rigid body. The sticks of her segment
    // are free meanwhile (FREE): they hold nothing, so what lies beyond them is a piece of its own, and it goes home as one (test/cpu_air.js's homes). They come in a list (b[24..31], the step's words 108 to 115: a stick's number and 1, with a minus: free no more), 8 a step, and stay free while the box's fourth number is 1. 2: every damaged stick is free. 0: none is. Once a stick is free no more the web holds it where it stands, and she
    // glues it. Build 235: no web lies between two pieces while the float carries the plane
    const St = O.St, R = FBF.PHYS.spider.web.reach, md = float && b !== null ? b[3] : 0; let c = 0, fr = 0; // fr: the sticks that become free
    if (md === 1) for (let t = 24; t < 32; t++) { const k = Math.abs(b[t]) - 1, on = b[t] > 0; if (k >= 0 && (O.brk[k] & 39) && !(O.brk[k] & 64) && on !== ((O.brk[k] & EN.FREE) !== 0)) { O.brk[k] ^= EN.FREE; c++; if (on) fr++; } }
    for (let k = 0; k < St.nS; k++) { const m = O.brk[k], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if ((m & 64) || !(m & 39) || St.wire[k] || O.gone[i] || O.gone[j]) continue; const f = md === 2 ? EN.FREE : md === 1 ? m & EN.FREE : 0; if ((m & EN.FREE) !== f) { O.brk[k] = (m & ~EN.FREE) | f; c++; if (f) fr++; }
      if ((m & EN.WEB) || !(float || inBox(St, i, b) || inBox(St, j, b)) || (float && O.pc.lab[i] !== O.pc.lab[j])) continue;
      if (Math.hypot(O.x[j * 3] - O.x[i * 3], O.x[j * 3 + 1] - O.x[i * 3 + 1], O.x[j * 3 + 2] - O.x[i * 3 + 2]) - St.L64[k] < R) { O.brk[k] |= EN.WEB; c++; } }
    if (fr || (c && !O.pc.run)) O.pc.cnt = [-1, -1, -1]; return c; // (build 382: a web that comes, or a stick that is free no more, only adds a link, so a search that runs goes on)
  }
  function webRest(O, dt) { // build 231 (particle/frame.wgsl's glue0): which links a web holds in this slot (gl.on: 1, or 2 as a string while its stick is folded far; 3, build 234: no web, but a snapped stick whose halves fold), with how much pull at the most (gl.wp), and how far off its length each lets its two joints stand at the slot's end (gl.u0): the way now, less what the web reels in. A web lies along each stick with the mark WEB, and along each diagonal of a square that such a stick
    // borders, if the square's paper (or the stick across it) holds nothing there: a chunk cracked off along straight parallel sticks could else swing sideways on them, as paper is what holds that in a whole plane. Build 239: while the float carries the plane (rig) a web whose stick stands further off than W.close and W.bent only holds it: it reels nothing in and turns no end, in the place of the glue that broke. While the float still takes the weight (O.rigS below 1) such a web lets go of its pull by the same share (v), since a frame that is let go at once springs back and breaks. One that stands
    // nearer brings its stick home as in the air, so what the free parts leave (a millimeter or so) comes to fit. None lies at a stick that is free
    const St = O.St, gl = O.gl, W = FBF.PHYS.spider.web, rig = !!O.floats, fade = W.calm * (1 - Math.min(1, O.rigS)), NO = FBF.frame.NONE, ARM = FBF.PHYS.build.stick.width; gl.on.fill(0); // ARM (build 259): the least lever of a web's turn (proc/energy.js's link): the bends that it turns back are those of the law's way, c of the unit way
    if (!O.brk) return; let any = false;
    const pull = (k, b, v) => { gl.wp[k] = Math.floor(256 * (v > 0 ? v : 1) * Math.min(W.pull, W.side / Math.max(b, 1e-6)) + 0.5) / 256; }, letgo = (d, b) => (rig && !(Math.abs(d) < W.close && b < W.bent) ? fade : 1); // the most pull of a web whose stick stands b (rad) off its angle, in steps of 1/256 N as the GPU keeps it
    const lay = (k, b) => { const i = St.lnk[k * 4] * 3, j = St.lnk[k * 4 + 1] * 3, L = St.L64[k], P = St.pos, l = Math.hypot(O.x[j] - O.x[i], O.x[j + 1] - O.x[i + 1], O.x[j + 2] - O.x[i + 2]), d = l - L, a = Math.abs(d); if (k >= St.nS) { b = 2 * a / L; if (a >= W.skew * L || (rig && O.pc.lab[i / 3] !== O.pc.lab[j / 3])) return; if (rig) for (const q of [i / 3, j / 3]) { EN.rot(O.q, q * 4, P[j / 3 * 4] - P[i / 3 * 4], P[j / 3 * 4 + 1] - P[i / 3 * 4 + 1], P[j / 3 * 4 + 2] - P[i / 3 * 4 + 2], tw, 0); b = Math.max(b, Math.hypot(tw[0] / L - (O.x[j] - O.x[i]) / l, tw[1] / L - (O.x[j + 1] - O.x[i + 1]) / l, tw[2] / L - (O.x[j + 2] - O.x[i + 2]) / l)); } } // build 235: while the float carries the plane a web along a diagonal pulls the less the further its two joints' turns stand off its way, as a stick's web does. By its length alone it held with all of its pull across a fold, and it broke the frame beside it
      const v = letgo(d, b); gl.on[k] = 1; pull(k, b, v); gl.u0[k] = v === 0 ? d : Math.sign(d) * Math.max(0, a - dt * Math.min(W.most, Math.max(W.least, W.near * a))); };
    for (let k = 0; k < St.nS; k++) if (webbed(O, O.brk[k]) && !(O.brk[k] & EN.FREE)) { any = true; const m = O.brk[k]; bends(St, k, O.x, O.q, bn, O.er); const b = Math.max(Math.hypot(bn[0], bn[1], bn[2]), Math.hypot(bn[3], bn[4], bn[5])), i3 = St.lnk[k * 4] * 3, j3 = St.lnk[k * 4 + 1] * 3, far = Math.hypot(O.x[j3] - O.x[i3], O.x[j3 + 1] - O.x[i3 + 1], O.x[j3 + 2] - O.x[i3 + 2]), c = far / Math.sqrt(far * far + ARM * ARM), v = letgo(far - St.L64[k], b); lay(k, b); if (b > W.fold && v > 0) gl.on[k] = 2; // each cracked end's rest: its angle now, turned toward its design by the web's swing
      for (let end = 0; end < 2; end++) if ((m & 36) || (m & (1 << end))) { const o = end * 3; for (let a = 0; a < 3; a++) bn[o + a] = (1 - c) * O.er[k * 6 + o + a] + c * bn[o + a]; const l = Math.hypot(bn[o], bn[o + 1], bn[o + 2]), f = v === 0 ? 1 : l > 0 ? Math.max(0, 1 - W.swing * v * dt / l) : 0; for (let a = 0; a < 3; a++) gl.e[k * 6 + o + a] = O.er[k * 6 + o + a] - f * bn[o + a]; } }
    for (let k = 0; k < St.nS; k++) { const m = O.brk[k]; if ((m & 612) !== 4 || gl.on[k] || O.pc.lab[St.lnk[k * 4]] !== O.pc.lab[St.lnk[k * 4 + 1]]) continue; const i = St.lnk[k * 4] * 3, j = St.lnk[k * 4 + 1] * 3, L = St.L64[k], l = Math.hypot(O.x[j] - O.x[i], O.x[j + 1] - O.x[i + 1], O.x[j + 2] - O.x[i + 2]); if (l < L) { gl.on[k] = 3; gl.u0[k] = l - L; gl.wp[k] = EN.fold(L, l); } } // build 234: a snapped stick's two halves push on each other, from its length now on, while its joints are of one piece. Once nothing else holds them together the halves slip past each other (and the solve gives each piece a step length of its own, as pieces share no link)
    if (!any) return;
    for (let s = 0; s < (O.has || St.nQ); s++) { const e = (c) => St.sq[s * 8 + 4 + (c & 3)], live = (c) => e(c) !== NO && (O.brk[e(c)] & 64) === 0, at = (c) => live(c) || live(c + 3); let w = false, f = false; for (let c = 0; c < 4; c++) if (e(c) !== NO && webbed(O, O.brk[e(c)])) { w = true; if (O.brk[e(c)] & EN.FREE) f = true; }
      if (w && !f) for (let t = 0; t < 2; t++) if (gl.share[2 * s + t] === 0 && at(t) && at(t + 2)) lay(St.nS + 2 * s + t, 0); } // at: a corner that stands, as one of its square's sticks does
  }
  function glueRest(O, B, hh, mode, dt) { // the step's glue, its loss joined in (tools/frame_lab.py's glue_rest): each stick's rest directions at its ends and its twist's rest, the factor on kg and kt,
    // and each paper tie's share of its square's tension field from the breaks at the slot's start (particle/frame.wgsl's glue0). The loss is hot glue's own, four relaxations (build 124,
    // FBF.frame.loss): each glued end's bend b and each twist has a flow s_i in each relaxation that relaxes toward it, ds_i/dt = (b - s_i) / tau_i, and the glue's stress is its relaxed part b
    // and the flowing parts up (b - s_i). BDF2 takes each flow's guess s~_i = -(a1 s_i + a2 s_i-) / a0 from its own history (O.gs, O.gsm: stick, relaxation, then the 7 numbers), so in the step
    // relaxation i is a spring of m_i = up / (1 + hh / tau_i) toward s~_i. Together with the glue's own spring they make one spring of 1 + M (M = sum m_i) toward the bend sum m_i s~_i / (1 + M).
    // mode: 'now' after a fresh start, home or a throw (the frame at rest or moving as one: each flow at its bends now), 'restart' where BDF2 restarts (each flow a slot of dt before at its
    // own rate), 'hold' while the catch holds the plane (each flow keeps its place and stops its guess), else each flow's own history (a kick and a pressed point's stop leave it as it was). Build 175: in a slot of h that touches the weights are implicit Euler's, and each flow's guess is the flow now
    const St = O.St, A = FBF.frame.loss.arms, NA = A.length, gl = O.gl;
    let M = 0; for (let r = 0; r < NA; r++) { MS[r] = A[r].up / (1 + hh / A[r].tau); M += MS[r]; }
    gl.f = 1 + M;
    if (O.brk) for (let t = 0; t < St.nT; t++) gl.share[t] = EN.share(St, O.brk, St.nS + t);
    for (let k = 0; k < St.nS; k++) {
      bends(St, k, O.x, O.q, bn, O.er);
      for (let a = 0; a < 7; a++) bm[a] = 0;
      for (let r = 0; r < NA; r++) for (let a = 0; a < 7; a++) {
        const o = (k * NA + r) * 7 + a;
        if (mode === 'now') { O.gs[o] = bn[a]; O.gsm[o] = bn[a]; } else if (mode === 'restart') O.gsm[o] = O.gs[o] - dt * (bn[a] - O.gs[o]) / A[r].tau; else if (mode === 'hold') O.gsm[o] = O.gs[o];
        O.gst[o] = -(B.a1 * O.gs[o] + B.a2 * O.gsm[o]) / B.a0; // s~_i: BDF2's guess at the flow
        bm[a] += MS[r] * O.gst[o] / (1 + M);
      }
      for (let a = 0; a < 3; a++) { gl.e[k * 6 + a] = O.er[k * 6 + a] - bm[a]; gl.e[k * 6 + 3 + a] = O.er[k * 6 + 3 + a] - bm[3 + a]; }
      gl.tau[k] = bm[6];
      const m = O.brk ? O.brk[k] : 0; if (m & 3 && !(m & 36)) for (let end = 0; end < 2; end++) if ((m >> end) & 1) for (let a = 0; a < 3; a++) gl.e[k * 6 + end * 3 + a] = O.er[k * 6 + end * 3 + a] - O.gs[k * NA * 7 + end * 3 + a]; // build 234: a cracked end's rest is where it stopped (flow)
    }
    gl.drag = BB(); webRest(O, dt); O.ghNow = false;
  }
  const MS = new Float64Array(8); // each relaxation's spring in the step
  const BB = () => { const C = FBF.PHYS.build; return 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width); }; // the glue's break bend (rad), as brkOf has it
  function flow(O, hh) { // Build 234: the first flow of a cracked end holds no loss but the bend at which it rests. It gives way when the end bends further off it than the break bend, and it does not come back (particle/frame.wgsl's drags).
    // each flow at the slot's end (build 121): s_i+ = (tau_i s~_i + hh b+) / (tau_i + hh), BDF2 on ds_i/dt = (b - s_i) / tau_i with the bends b+ at the end; the history moves on
    const St = O.St, A = FBF.frame.loss.arms, NA = A.length, bb = BB();
    for (let k = 0; k < St.nS; k++) { bends(St, k, O.x, O.q, bn, O.er); for (let r = 0; r < NA; r++) { const tau = A[r].tau; for (let a = 0; a < 7; a++) { const o = (k * NA + r) * 7 + a; O.gsm[o] = O.gs[o]; O.gs[o] = (tau * O.gst[o] + hh * bn[a]) / (tau + hh); } }
      const m = O.brk ? O.brk[k] : 0; for (let end = 0; end < 2; end++) if ((m >> end) & 1) { const o = k * NA * 7 + end * 3, d0 = bn[end * 3] - O.gsm[o], d1 = bn[end * 3 + 1] - O.gsm[o + 1], d2 = bn[end * 3 + 2] - O.gsm[o + 2], f = Math.max(0, 1 - bb / Math.max(Math.hypot(d0, d1, d2), 1e-12)); O.gs[o] = O.gsm[o] + f * d0; O.gs[o + 1] = O.gsm[o + 1] + f * d1; O.gs[o + 2] = O.gsm[o + 2] + f * d2; } }
  }
  // ---- contacts in a world (tools/frame_lab.py's contacts, touch_terms and rigid_stop) ----
  function world(St) { return FBF.world.numbers(St); } // the world's numbers (proc/world.js)
  const SG = new Float64Array(3);
  function segSeg(p0, p1, p2, q0, q1, q2, a0, a1, a2, b0, b1, b2) { // the closest points of the segments p-q and a-b: s along p-q, t along a-b, and the distance (Ericson's, as the lab's seg_seg)
    const d10 = q0 - p0, d11 = q1 - p1, d12 = q2 - p2, d20 = b0 - a0, d21 = b1 - a1, d22 = b2 - a2, r0 = p0 - a0, r1 = p1 - a1, r2 = p2 - a2, tiny = 1e-20;
    const a = d10 * d10 + d11 * d11 + d12 * d12, e = d20 * d20 + d21 * d21 + d22 * d22, f = r0 * d20 + r1 * d21 + r2 * d22, c = d10 * r0 + d11 * r1 + d12 * r2, b = d10 * d20 + d11 * d21 + d12 * d22, den = a * e - b * b;
    const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    let s = den > tiny ? cl((b * f - c * e) / Math.max(den, tiny)) : 0, t = (b * s + f) / e;
    s = t < 0 ? cl(-c / Math.max(a, tiny)) : t > 1 ? cl((b - c) / Math.max(a, tiny)) : s; t = cl(t);
    if (a <= tiny) { s = 0; t = cl(f / e); }
    const w0 = p0 + d10 * s - (a0 + d20 * t), w1 = p1 + d11 * s - (a1 + d21 * t), w2 = p2 + d12 * s - (a2 + d22 * t);
    SG[0] = s; SG[1] = t; SG[2] = Math.sqrt(w0 * w0 + w1 * w1 + w2 * w2); return SG;
  }
  function axisPoint(p0, p1, p2, cp, out) { // the closest point to p on the capsule's segment
    const a = cp.a, b = cp.b, d0 = b[0] - a[0], d1 = b[1] - a[1], d2 = b[2] - a[2]; let t = ((p0 - a[0]) * d0 + (p1 - a[1]) * d1 + (p2 - a[2]) * d2) / (d0 * d0 + d1 * d1 + d2 * d2); t = t < 0 ? 0 : t > 1 ? 1 : t;
    out[0] = a[0] + t * d0; out[1] = a[1] + t * d1; out[2] = a[2] + t * d2;
  }
  const MP = new Float64Array(4);
  function hard(ct) { if (!ct) return false; if (ct.ne > 0) return true; for (let r = 0; r < ct.nj; r++) if (!ct.leg[r]) return true; return false; } // build 284: does the slot touch something that does not give: wood, the soil (leg: 1 a wheel's or a pin's wire, 2 the turf's blades)
  function legK(W, v, i, c) { const up = v[i * 3] * c[0] + v[i * 3 + 1] * c[1] + v[i * 3 + 2] * c[2]; return give(up, W.legBack); } // build 212 (particle/frame.wgsl's legK): the share of its stiffness that a leg gives in this slot. It gives back less the faster it springs out (its joint's velocity at the slot's start), so a hard landing does not throw the plane
  function give(v, V) { const q = Math.max(0, v) / V, u = q * q; return 1 / (1 + u * u); } // build 284: a spring's push while it springs out at v m/s, over its push at rest: half of it at V, and with the fourth power nearly all of it below V / 2 and nearly none over 2 V. So a slam comes back small, and a small wobble loses little
  function turf(T, h, way, wz, back, out) { // build 284 (particle/frame.wgsl's turfAt): the blades under a joint that stands h over the drawn ground, and that comes nearer to it by way in the slot's free move and by wz in the solve's so far. back: the share of their push that they give (give). out = [how far over the drawn ground the slot's spring ends, its stiffness]. False when the joint does not reach them. The push of the blades grows with the depth, so the slot takes its tangent at
    // the depth in the middle of its free way: a spring of that stiffness that ends where the tangent meets no push. With the stiffness of the slot's start alone the blades gave back more than they took, and a wreck hopped on
    const d = T.top - h; if (!(d + Math.max(0, way, wz) > 0)) return false; const e = Math.max(1e-4, Math.min(T.top + T.soil, d + 0.5 * way)), u = e * e / (T.d0 * T.d0), k = T.k * (1 + 3 * u); out[0] = T.top - e * 2 * u / (1 + 3 * u); out[1] = k * back; return true;
  }
  const TF = new Float64Array(2);
  function woodCaps(L) { const o = []; for (let i = 0; i < 8 * L.n; i += 8) o.push({ a: [L.f[i], L.f[i + 1], L.f[i + 2]], r: L.f[i + 3], b: [L.f[i + 4], L.f[i + 5], L.f[i + 6]], limb: L.limbs && L.f[i + 7] > 0.5 ? L.limbs[Math.round(L.f[i + 7]) - 1] : null }); return o; } // the wood's lines near the plane's way (particle/engine.js's setWood), as capsules
  // The wood that bends and breaks (particle/frame.wgsl's limbOf, giveW, giveK, softOf, woodF and woodV have the reasons). A wood's line may name a limb of W.wood.limbs: { k, m, most, ax, up, at }, its spring (N/m) and its mass (kg) at the line, how far it bends there before it breaks (m), the way along it, the limbs (their places plus 1, 0: none) under it and at which it breaks. Its state, made here: u, v, gone (1 it broke here, 2 it went with what broke), N the points that press on it, acc, f
  const WODZ = 0.1, NONE3 = [0, 0, 0];
  function limbOf(L, dt) { // how the limb L swings by itself in the slot (du) and how far a newton moves it (w)
    if (!L) return null; if (!L.u) { L.u = [0, 0, 0]; L.v = [0, 0, 0]; L.gone = 0; L.N = 0; L.acc = 0; L.f = [0, 0, 0]; } const a = dt * L.k / L.m, den = 1 + dt * 2 * WODZ * Math.sqrt(L.k / L.m) + dt * a; L.du = L.u.map((u, c) => dt / den * (L.v[c] - a * u)); L.w = Math.max(1, L.N) * dt * dt / (L.m * den); return L;
  }
  function limbHit(L, n0, n1, n2, v0, v1, v2, kw) { // the contact with the normal n on the limb L, its point at the speed v: [the spring of wood and limb in one, 1 when the limb is so light that it is no hit]
    const c = n0 * L.ax[0] + n1 * L.ax[1] + n2 * L.ax[2], w = L.w * (1 - c * c), va = Math.max(0, -(n0 * (v0 - L.v[0]) + n1 * (v1 - L.v[1]) + n2 * (v2 - L.v[2]))), C = FBF.PHYS.build; return [kw / (1 + kw * w), va / FBF.TIME.rate < w * 4 * (C.rupture * Math.pow(C.stick.width, 3) / 6) / 0.1 ? 1 : 0];
  }
  function limbsMove(O, dt, hold) { // after the slot's solve, before restart: the push on each limb, its swing, and what breaks
    const all = O.W && O.W.wood && O.W.wood.limbs; if (!all) return; const ct = O.ct, St = O.St, x = O.x, xm = O.xm; for (const L of all) limbOf(L, dt);
    if (ct && !hold) { for (let r = 0; r < ct.nj; r++) { const L = ct.jm[r]; if (!L) continue; const J = ct.jj[r]; let q = -ct.jc[r]; for (let c = 0; c < 3; c++) q += ct.jn[r * 3 + c] * x[J * 3 + c]; if (q < 0) for (let c = 0; c < 3; c++) L.f[c] += ct.jk[r] * q * ct.jn[r * 3 + c]; }
      for (let e = 0; e < ct.ne; e++) { const L = ct.em[e]; if (!L) continue; const k = ct.es[e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[e]; let q = -ct.ec[e]; for (let c = 0; c < 3; c++) q += ct.en[e * 3 + c] * ((1 - t) * x[i * 3 + c] + t * x[j * 3 + c]); if (q < 0) for (let c = 0; c < 3; c++) L.f[c] += ct.ek[e] * q * ct.en[e * 3 + c]; } }
    for (const L of all) { const f = L.f; L.f = [0, 0, 0]; if (L.gone) continue; const al = f[0] * L.ax[0] + f[1] * L.ax[1] + f[2] * L.ax[2], a = dt * L.k / L.m, den = 1 + dt * 2 * WODZ * Math.sqrt(L.k / L.m) + dt * a; for (let c = 0; c < 3; c++) { L.v[c] = (L.v[c] + dt / L.m * (f[c] - al * L.ax[c]) - a * L.u[c]) / den; L.u[c] += dt * L.v[c]; } if (Math.hypot(L.u[0], L.u[1], L.u[2]) >= L.most && L.at) limbOf(all[L.at - 1], dt).gone |= 1; }
    for (const L of all) for (let t = L, k = 0; t && k < 32; k++) { if (t.gone & 1) { L.gone |= 2; break; } t = t.up ? all[t.up - 1] : null; }
  }
  function touch(O, x, y, dt, z) { // the slot's contacts on the move from x (now) to y: each joint's planes (the ground's and the capsules', its K nearest), and each stick's point on the nearest capsule that
    // (build 180) z, when given: the solve's places so far, a second move from x that the search covers too (the floor's reach: a joint that bounces up finds no floor on its free move, and the solve drove one 37 mm into it)
    // meets it between its joints (5 samples of the move); each normal faces where the point is now; lambda: the push at the slot's start, for friction; eps: the slide speed times the slot's time. null when nothing touches
    O.unN.fill(0); const W = O.W, St = O.St, n = O.n, caps = W.wood && W.wood.n > 0 ? W.caps.concat(woodCaps(W.wood)) : W.caps, mg = W.margin, pa = new Float64Array(3), J = { jj: [], jn: [], jc: [], jk: [], jx0: [], jl: [], jfr: [], leg: [], jm: [], js: [], es: [], et: [], en: [], ec: [], ek: [], ex0: [], el: [], em: [], esoft: [] }, cand = [], limbs = W.wood && W.wood.limbs; for (const cp of caps) limbOf(cp.limb, dt);
    for (let i = 0; i < n; i++) {
      if (O.gone[i]) continue; // build 208: a joint that is not in the step touches nothing. Before, a part that had left on the ground still touched it, and kept the plane's slots on the ground's way while it lay in the ground's mesh
      const x0 = x[i * 3], x1 = x[i * 3 + 1], x2 = x[i * 3 + 2], y0 = y[i * 3], y1 = y[i * 3 + 1], y2 = y[i * 3 + 2]; cand.length = 0;
      const gk = St.gearKind ? St.gearKind[i] : 0, kg = gk ? W.leg : W.kgd, rw = gk === 1 ? (W.wheel || 0) : 0; // build 212: the ground pushes a wheel or a pin through its leg's spring (kg). build 198: a wheel touches at its rim, its radius out from its joint (the handoff of build 197: "count the stance at the rims")
      const mp = W.mesh ? FBF.world.meshPlane(W.mesh, x0, x1, x2 - W.ground, rw, MP) : false; // build 198: the ground's mesh (proc/world.js: its rise over the ground's height), or the flat ground outside it
      const so = gk ? 0 : W.turf.soil, h0 = (mp ? mp[3] : x2 - W.ground - rw) + so; // build 284: so: how far the hard soil lies under the drawn ground for this joint (a wheel and a pin stand on the drawn ground). build 208 (particle/frame.wgsl's touchJ): the ground lets a joint that the spider built under it (O.und) pass, until the plane has carried it out. Before, the ground pushed it out at once: a wheel built 30 mm deep left at 16 m/s and threw the plane into the air
      let kn = kg; if (O.und[i] && (mp || !W.mesh || !(W.mesh.mode > 0)) && h0 < -SV.touch.under) { O.unN[i] = 1; const r = gk ? 1 - O.und[i] : 0; kn = r < 0.05 ? 0 : kg * r * r; } // build 212: a new leg takes the weight slowly (O.und falls from 1 to 0 in PHYS.build.gear.rise, step), so it lifts the plane onto it
      if (kn === 0) { /* it passes */ }
      else if (mp) { const m0 = mp[0], m1 = mp[1], m2 = mp[2], h = mp[3], wf = -(m0 * (y0 - x0) + m1 * (y1 - x1) + m2 * (y2 - x2)), wz = z ? -(m0 * (z[i * 3] - x0) + m1 * (z[i * 3 + 1] - x1) + m2 * (z[i * 3 + 2] - x2)) : 0, gap = h - Math.max(0, wf, wz), at = m0 * x0 + m1 * x1 + m2 * x2 - h; if (gap + so < mg) cand.push([m0, m1, m2, at - so, kn, gap + so, 1]); // its plane lies h under the joint along its normal
        if (!gk && turf(W.turf, h, wf, wz, give(m0 * O.v[i * 3] + m1 * O.v[i * 3 + 1] + m2 * O.v[i * 3 + 2], W.turf.back), TF)) cand.push([m0, m1, m2, at + TF[0], TF[1], gap - TF[0], 0, null, 0, 2]); }
      else if (!W.mesh || !(W.mesh.mode > 0)) { const gap = Math.min(x2, y2, z ? z[i * 3 + 2] : Infinity) - W.ground - rw; if (gap + so < mg) cand.push([0, 0, 1, W.ground + rw - so, kn, gap + so, 1]); // 1: the ground's plane (build 199: in the valley no ground lies outside the mesh)
        if (!gk && turf(W.turf, x2 - W.ground, x2 - y2, z ? x2 - z[i * 3 + 2] : 0, give(O.v[i * 3 + 2], W.turf.back), TF)) cand.push([0, 0, 1, W.ground + TF[0], TF[1], gap - TF[0], 0, null, 0, 2]); }
      for (const cp of caps) {
        const L = cp.limb; if (L && L.gone) continue; const [u0, u1, u2] = L ? L.u : NONE3, [g0, g1, g2] = L ? L.du : NONE3, a0 = x0 - u0, a1 = x1 - u1, a2 = x2 - u2; // the limb's own frame: the wood at rest, and the joint's way less the limb's
        const d = Math.min(segSeg(a0, a1, a2, y0 - u0 - g0, y1 - u1 - g1, y2 - u2 - g2, cp.a[0], cp.a[1], cp.a[2], cp.b[0], cp.b[1], cp.b[2])[2], z ? segSeg(a0, a1, a2, z[i * 3] - u0 - g0, z[i * 3 + 1] - u1 - g1, z[i * 3 + 2] - u2 - g2, cp.a[0], cp.a[1], cp.a[2], cp.b[0], cp.b[1], cp.b[2])[2] : Infinity);
        if (!(d < cp.r + rw + mg)) continue;
        axisPoint(a0, a1, a2, cp, pa); let n0 = a0 - pa[0], n1 = a1 - pa[1], n2 = a2 - pa[2]; const ln = Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2);
        if (ln > 1e-12) { n0 /= ln; n1 /= ln; n2 /= ln; } else { const m0 = y0 - x0, m1 = y1 - x1, m2 = y2 - x2, ml = Math.max(Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2), 1e-12); n0 = -m0 / ml; n1 = -m1 / ml; n2 = -m2 / ml; }
        const T = L ? limbHit(L, n0, n1, n2, O.v[i * 3], O.v[i * 3 + 1], O.v[i * 3 + 2], W.kw) : null; cand.push([n0, n1, n2, n0 * (pa[0] + u0 + g0) + n1 * (pa[1] + u1 + g1) + n2 * (pa[2] + u2 + g2) + cp.r + rw, T ? T[0] : W.kw, d - cp.r - rw, 0, L, T ? T[1] : 0]);
      }
      if (!cand.length) continue;
      const order = cand.map((c, k) => k).sort((a, b) => cand[a][5] - cand[b][5] || a - b); // nearest first, ties in the found order (the lab's stable sort)
      for (let r = 0; r < Math.min(W.K, order.length); r++) { const c = cand[order[r]]; if (c[6]) J.ground = true; J.jj.push(i); J.jn.push(c[0], c[1], c[2]); J.jc.push(c[3]); J.jk.push(c[4] * (gk && c[6] ? legK(W, O.v, i, c) : 1)); c[4] = J.jk[J.jk.length - 1]; J.jx0.push(x0, x1, x2); J.leg.push(c[9] || (gk && c[6] ? 1 : 0)); J.jm.push(c[7] || null); J.js.push(c[8] || 0); if (c[7]) { const e = z || y, o = i * 3; if (c[0] * e[o] + c[1] * e[o + 1] + c[2] * e[o + 2] < c[3]) c[7].acc++; } J.jl.push(c[4] * Math.max(0, -(c[0] * x0 + c[1] * x1 + c[2] * x2 - c[3]))); frOf(O, i, c[0], c[1], c[2], J.jfr); }
    }
    const best = new Map();
    for (let ci = 0; ci < caps.length; ci++) {
      const cp = caps[ci], L = cp.limb; if (L && L.gone) continue; const [u0, u1, u2] = L ? L.u : NONE3, [g0, g1, g2] = L ? L.du : NONE3;
      for (let k = 0; k < St.nS; k++) {
        if (O.brk && (O.brk[k] & (100 | EN.FREE))) continue; // (build 247: 64, a stick that is not built touches nothing) a snapped or severed stick has no body between its joints, nor one that is free (particle/frame.wgsl's touchS)
        const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; let dm = Infinity, tm = 0;
        for (const e of z ? [y, z] : [y]) for (const f of [0, 0.25, 0.5, 0.75, 1]) { // the free move's 5 samples, then (build 180) the solve's
          const r = segSeg(x[i * 3] - u0 + f * (e[i * 3] - x[i * 3] - g0), x[i * 3 + 1] - u1 + f * (e[i * 3 + 1] - x[i * 3 + 1] - g1), x[i * 3 + 2] - u2 + f * (e[i * 3 + 2] - x[i * 3 + 2] - g2), x[j * 3] - u0 + f * (e[j * 3] - x[j * 3] - g0), x[j * 3 + 1] - u1 + f * (e[j * 3 + 1] - x[j * 3 + 1] - g1), x[j * 3 + 2] - u2 + f * (e[j * 3 + 2] - x[j * 3 + 2] - g2), cp.a[0], cp.a[1], cp.a[2], cp.b[0], cp.b[1], cp.b[2]);
          if (r[2] < dm) { dm = r[2]; tm = r[0]; }
        }
        if (dm < cp.r + mg && tm > 0.02 && tm < 0.98) { const o = best.get(k); if (!o || dm - cp.r < o[0]) best.set(k, [dm - cp.r, ci, tm]); }
      }
    }
    for (const k of [...best.keys()].sort((a, b) => a - b)) {
      const [, ci, t] = best.get(k), cp = caps[ci], L = cp.limb, [u0, u1, u2] = L ? L.u : NONE3, [g0, g1, g2] = L ? L.du : NONE3, i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], p0 = (1 - t) * x[i * 3] + t * x[j * 3], p1 = (1 - t) * x[i * 3 + 1] + t * x[j * 3 + 1], p2 = (1 - t) * x[i * 3 + 2] + t * x[j * 3 + 2];
      axisPoint(p0 - u0, p1 - u1, p2 - u2, cp, pa); let n0 = p0 - u0 - pa[0], n1 = p1 - u1 - pa[1], n2 = p2 - u2 - pa[2]; const ln = Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2);
      if (ln < 1e-12) { const m0 = (1 - t) * (y[i * 3] - x[i * 3]) + t * (y[j * 3] - x[j * 3]), m1 = (1 - t) * (y[i * 3 + 1] - x[i * 3 + 1]) + t * (y[j * 3 + 1] - x[j * 3 + 1]), m2 = (1 - t) * (y[i * 3 + 2] - x[i * 3 + 2]) + t * (y[j * 3 + 2] - x[j * 3 + 2]), ml = Math.max(Math.sqrt(m0 * m0 + m1 * m1 + m2 * m2), 1e-12); n0 = -m0 / ml; n1 = -m1 / ml; n2 = -m2 / ml; } else { n0 /= ln; n1 /= ln; n2 /= ln; }
      const c = n0 * (pa[0] + u0 + g0) + n1 * (pa[1] + u1 + g1) + n2 * (pa[2] + u2 + g2) + cp.r, V = O.v, T = L ? limbHit(L, n0, n1, n2, (1 - t) * V[i * 3] + t * V[j * 3], (1 - t) * V[i * 3 + 1] + t * V[j * 3 + 1], (1 - t) * V[i * 3 + 2] + t * V[j * 3 + 2], W.kw) : null, kk = T ? T[0] : W.kw; J.em.push(L || null); J.esoft.push(T ? T[1] : 0); if (L) { const e = z || y; if (n0 * ((1 - t) * e[i * 3] + t * e[j * 3]) + n1 * ((1 - t) * e[i * 3 + 1] + t * e[j * 3 + 1]) + n2 * ((1 - t) * e[i * 3 + 2] + t * e[j * 3 + 2]) < c) L.acc++; }
      J.es.push(k); J.et.push(t); J.en.push(n0, n1, n2); J.ec.push(c); J.ek.push(kk); J.ex0.push(p0, p1, p2); J.el.push(kk * Math.max(0, -(n0 * p0 + n1 * p1 + n2 * p2 - c)));
    }
    if (limbs) for (const L of limbs) if (L.u) { L.N = L.acc; L.acc = 0; } // the points on each limb, for the next search
    if (!J.jj.length && !J.es.length) return null;
    const ct = { ground: !!J.ground, nj: J.jj.length, ne: J.es.length, jj: Int32Array.from(J.jj), jn: Float64Array.from(J.jn), jc: Float64Array.from(J.jc), jk: Float64Array.from(J.jk), jx0: Float64Array.from(J.jx0), jl: Float64Array.from(J.jl), leg: Uint8Array.from(J.leg), jm: J.jm, js: J.js, em: J.em, esoft: J.esoft, jfr: Float64Array.from(J.jfr), es: Int32Array.from(J.es), et: Float64Array.from(J.et), en: Float64Array.from(J.en), ec: Float64Array.from(J.ec), ek: Float64Array.from(J.ek), ex0: Float64Array.from(J.ex0), el: Float64Array.from(J.el), eps: W.slide * dt, mu: W.mu, pfr: Float64Array.of(W.mu, W.mu, 0, 0), first: new Int32Array(n + 1), srow: new Int32Array(St.nS).fill(-1) };
    for (let r = 0; r < ct.nj; r++) ct.first[ct.jj[r] + 1]++; for (let i = 0; i < n; i++) ct.first[i + 1] += ct.first[i]; // each joint's planes: rows first[i] .. first[i + 1] - 1
    for (let r = 0; r < ct.ne; r++) ct.srow[ct.es[r]] = r;
    return ct;
  }
  function tangents(n0, n1, n2, t) { // build 176 (particle/frame.wgsl's tangents): a fixed pair of directions in the plane of the normal n, t = [t1 (3), t2 (3)]
    const ex = Math.abs(n2) < 0.9 ? [0, 0, 1] : [1, 0, 0]; let a0 = n1 * ex[2] - n2 * ex[1], a1 = n2 * ex[0] - n0 * ex[2], a2 = n0 * ex[1] - n1 * ex[0]; const l = Math.hypot(a0, a1, a2); a0 /= l; a1 /= l; a2 /= l;
    t[0] = a0; t[1] = a1; t[2] = a2; t[3] = n1 * a2 - n2 * a1; t[4] = n2 * a0 - n0 * a2; t[5] = n0 * a1 - n1 * a0; return t;
  }
  const TB = new Float64Array(6);
  function frOf(O, i, n0, n1, n2, out) { // build 176 (particle/frame.wgsl's touchJ): joint i's friction on a plane of normal n: along its rolling way, across it, and that way in the plane's own pair of directions
    // (tangents). A wheel (proc/frame.js's gearKind 1) rolls along its hull with the rolling friction (PHYS.course.wheel, build 94's leg wheel on short grass) and grips across it with the frame's: its
    // axle is the design's span way, turned as its joint at the slot's start. A wheel whose axle stands square to the plane lies on its face and grips as the frame. The tail's pin drags at half the
    // frame's friction (build 94: "the pin skids, at half the frame's friction (Tony: roll better)"). Every other joint grips with the frame's friction
    const W = O.W, kd = O.St.gearKind ? O.St.gearKind[i] : 0, mu = W.mu;
    if (kd === 2) { out.push(0.5 * mu, 0.5 * mu, 0, 0); return; }
    if (kd !== 1) { out.push(mu, mu, 0, 0); return; }
    const q = O.q, o = i * 4, qx = q[o], qy = q[o + 1], qz = q[o + 2], qw = q[o + 3]; // the axle R(q) (1, 0, 0)
    let a0 = 1 - 2 * (qy * qy + qz * qz), a1 = 2 * (qx * qy + qw * qz), a2 = 2 * (qx * qz - qw * qy); const an = a0 * n0 + a1 * n1 + a2 * n2; a0 -= an * n0; a1 -= an * n1; a2 -= an * n2;
    const al = Math.hypot(a0, a1, a2); if (!(al > 1e-6)) { out.push(mu, mu, 0, 0); return; }
    a0 /= al; a1 /= al; a2 /= al; const f0 = n1 * a2 - n2 * a1, f1 = n2 * a0 - n0 * a2, f2 = n0 * a1 - n1 * a0; tangents(n0, n1, n2, TB); // f: the rolling way, n x the axle
    out.push(W.roll, mu, f0 * TB[0] + f1 * TB[1] + f2 * TB[2], f0 * TB[3] + f1 * TB[4] + f2 * TB[5]);
  }
  const SM = new Float64Array(3);
  function rounded(y, eps) { if (y < eps) { SM[0] = -y * y * y / (3 * eps * eps) + y * y / eps + eps / 3; SM[1] = -y / (eps * eps) + 2 / eps; SM[2] = -2 * y / (eps * eps) + 2 / eps; } else { SM[0] = y; SM[1] = 1 / Math.max(y, 1e-300); SM[2] = 0; } return SM; } // build 176: the friction's rounded |slide| f0(y), f0'(y) / y and f0''(y)
  const TT = { E: 0, g: new Float64Array(3), H: new Float64Array(9), Hs: new Float64Array(9) };
  function tterm(P0, P1, P2, n0, n1, n2, c, k, l, Q0, Q1, Q2, fr, fo, eps) { // one contact at the point P: its push k/2 min(0, s)^2 and its friction mu l f0(|u|), u the point's sideways move from Q (the slot's start); energy, gradient, 3 by 3 block, and the block with the friction's secant stiffness (Hs).
    // fr[fo..fo + 3]: the friction (frOf): along the rolling way, across it, and the way in the plane's tangents. Build 176: where the two differ (a wheel), the friction is a rolling part along the way and a side part across it, each
    // l mu f0(|its slide|) (build 94's wheel: "rolls along, grips across"); else mu l f0(|u|) as before
    const mu = fr[fo + 1];
    const s = n0 * P0 + n1 * P1 + n2 * P2 - c, sn = Math.min(s, 0); let u0 = P0 - Q0, u1 = P1 - Q1, u2 = P2 - Q2; const un = u0 * n0 + u1 * n1 + u2 * n2; u0 -= un * n0; u1 -= un * n1; u2 -= un * n2;
    if (fr[fo] !== mu && (fr[fo + 2] !== 0 || fr[fo + 3] !== 0)) { // a wheel: it rolls along fa (fr[fo]) and grips across it, along sa = n x fa (mu)
      tangents(n0, n1, n2, TB); const fa0 = fr[fo + 2] * TB[0] + fr[fo + 3] * TB[3], fa1 = fr[fo + 2] * TB[1] + fr[fo + 3] * TB[4], fa2 = fr[fo + 2] * TB[2] + fr[fo + 3] * TB[5], sa0 = n1 * fa2 - n2 * fa1, sa1 = n2 * fa0 - n0 * fa2, sa2 = n0 * fa1 - n1 * fa0;
      const ua = u0 * fa0 + u1 * fa1 + u2 * fa2, uc = u0 * sa0 + u1 * sa1 + u2 * sa2, sa = rounded(Math.abs(ua), eps), fA = sa[0], gA = sa[1], hA = sa[2], sc = rounded(Math.abs(uc), eps), fC = sc[0], gC = sc[1], hC = sc[2], ma = fr[fo];
      const aa = ma * l * gA, ac = mu * l * gC, ba = ma * l * hA, bc = mu * l * hC, kn = s < 0 ? k : 0, nv = [n0, n1, n2], fv = [fa0, fa1, fa2], sv = [sa0, sa1, sa2];
      TT.E = 0.5 * k * sn * sn + l * (ma * fA + mu * fC); for (let r = 0; r < 3; r++) TT.g[r] = k * sn * nv[r] + aa * ua * fv[r] + ac * uc * sv[r];
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const nn = kn * nv[r] * nv[q]; TT.Hs[r * 3 + q] = nn + aa * fv[r] * fv[q] + ac * sv[r] * sv[q]; TT.H[r * 3 + q] = nn + ba * fv[r] * fv[q] + bc * sv[r] * sv[q]; }
      return TT;
    }
    const yv = Math.sqrt(u0 * u0 + u1 * u1 + u2 * u2), f0 = yv < eps ? -yv * yv * yv / (3 * eps * eps) + yv * yv / eps + eps / 3 : yv, f1y = yv < eps ? -yv / (eps * eps) + 2 / eps : 1 / Math.max(yv, 1e-300), df1 = yv < eps ? -2 * yv / (eps * eps) + 2 / eps : 0;
    TT.E = 0.5 * k * sn * sn + mu * l * f0; const a = mu * l * f1y; TT.g[0] = k * sn * n0 + a * u0; TT.g[1] = k * sn * n1 + a * u1; TT.g[2] = k * sn * n2 + a * u2;
    const kn = s < 0 ? k : 0, b = mu * l * (df1 - f1y * (yv > 0 ? 1 : 0)), iy = 1 / Math.max(yv, 1e-300), h0 = u0 * iy, h1 = u1 * iy, h2 = u2 * iy, nv = [n0, n1, n2], hv = [h0, h1, h2];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const t = kn * nv[r] * nv[q] + a * ((r === q ? 1 : 0) - nv[r] * nv[q]); TT.Hs[r * 3 + q] = t; TT.H[r * 3 + q] = t + b * hv[r] * hv[q]; } // Hs: the friction's secant stiffness a in every sideways direction (the rigid stop's)
    return TT;
  }
  function planeT(ct, r, x) { const J = ct.jj[r]; return tterm(x[J * 3], x[J * 3 + 1], x[J * 3 + 2], ct.jn[r * 3], ct.jn[r * 3 + 1], ct.jn[r * 3 + 2], ct.jc[r], ct.jk[r], ct.jl[r], ct.jx0[r * 3], ct.jx0[r * 3 + 1], ct.jx0[r * 3 + 2], ct.jfr, r * 4, ct.eps); } // joint plane r
  function pointT(O, ct, r, x) { const k = ct.es[r], i = O.St.lnk[k * 4], j = O.St.lnk[k * 4 + 1], t = ct.et[r]; return tterm((1 - t) * x[i * 3] + t * x[j * 3], (1 - t) * x[i * 3 + 1] + t * x[j * 3 + 1], (1 - t) * x[i * 3 + 2] + t * x[j * 3 + 2], ct.en[r * 3], ct.en[r * 3 + 1], ct.en[r * 3 + 2], ct.ec[r], ct.ek[r], ct.el[r], ct.ex0[r * 3], ct.ex0[r * 3 + 1], ct.ex0[r * 3 + 2], ct.pfr, 0, ct.eps); } // stick point r
  function linkC(O, k, x, q) { // link k's energy, gradient and 12 by 12 block (EN.link), with its stick's contact between its joints joined: the point's weights 1 - t and t on its ends' places
    const L = EN.link(O.St, k, x, q, O.L, O.St.kg, O.St.kt, O.gl, O.brk), ct = O.ct;
    if (!ct || k >= O.St.nS || ct.srow[k] < 0) return L;
    const r = ct.srow[k], t = ct.et[r], T = pointT(O, ct, r, x), w = [1 - t, t];
    L.E += T.E;
    for (let a = 0; a < 2; a++) { for (let c = 0; c < 3; c++) L.g[a * 6 + c] += w[a] * T.g[c]; for (let b = 0; b < 2; b++) for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) L.H[(a * 6 + r2) * 12 + b * 6 + c] += w[a] * w[b] * T.H[r2 * 3 + c]; }
    return L;
  }
  function planesE(O, J, x) { const ct = O.ct; let E = 0; if (ct) for (let r = ct.first[J]; r < ct.first[J + 1]; r++) E += planeT(ct, r, x).E; return E; } // joint J's own planes' energy
  function points(O, x, ct, P) { // every contact's point (the joints' planes, then the sticks' points), its normal, offset and stiffness
    const St = O.St, N = ct.nj + ct.ne; P.n = N; P.p = new Float64Array(3 * N); P.nv = new Float64Array(3 * N); P.c = new Float64Array(N); P.k = new Float64Array(N);
    for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r]; for (let c = 0; c < 3; c++) { P.p[r * 3 + c] = x[J * 3 + c]; P.nv[r * 3 + c] = ct.jn[r * 3 + c]; } P.c[r] = ct.jc[r]; P.k[r] = ct.jk[r]; }
    for (let e = 0; e < ct.ne; e++) { const r = ct.nj + e, k = ct.es[e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[e]; for (let c = 0; c < 3; c++) { P.p[r * 3 + c] = (1 - t) * x[i * 3 + c] + t * x[j * 3 + c]; P.nv[r * 3 + c] = ct.en[e * 3 + c]; } P.c[r] = ct.ec[e]; P.k[r] = ct.ek[e]; }
    return P;
  }
  function rigidRows(O, P, c0, c1, c2, w, gg, H, Mr, HM, L) { // piece L's contacts on its rigid move w (6 numbers about the middle c): each one's push and friction at its moved point (tterm), into gg (the force
    // and the turn's share), and its secant stiffness into H (6 by 6) when H is given. L: the piece's label (its least joint; build 187), the plane's before
    const ct = O.ct, N = P.n, lab = O.pc.lab;
    for (let r = 0; r < N; r++) {
      if (lab[r < ct.nj ? ct.jj[r] : O.St.lnk[ct.es[r - ct.nj] * 4]] !== L) continue;
      const o = r < ct.nj ? r : r - ct.nj, Q = r < ct.nj ? ct.jx0 : ct.ex0, l = r < ct.nj ? ct.jl[o] : ct.el[o], r0 = P.p[r * 3] - c0, r1 = P.p[r * 3 + 1] - c1, r2 = P.p[r * 3 + 2] - c2; // the point's lever from the middle
      const T = tterm(P.p[r * 3] + w[0] + w[4] * r2 - w[5] * r1, P.p[r * 3 + 1] + w[1] + w[5] * r0 - w[3] * r2, P.p[r * 3 + 2] + w[2] + w[3] * r1 - w[4] * r0, P.nv[r * 3], P.nv[r * 3 + 1], P.nv[r * 3 + 2], P.c[r], P.k[r], l, Q[o * 3], Q[o * 3 + 1], Q[o * 3 + 2], r < ct.nj ? ct.jfr : ct.pfr, r < ct.nj ? o * 4 : 0, ct.eps); // the point moved by the shift and the turn
      gg[0] += T.g[0]; gg[1] += T.g[1]; gg[2] += T.g[2]; gg[3] += r1 * T.g[2] - r2 * T.g[1]; gg[4] += r2 * T.g[0] - r0 * T.g[2]; gg[5] += r0 * T.g[1] - r1 * T.g[0]; // the turn's share: the lever times the force
      if (!H) continue;
      Mr[0] = 0; Mr[1] = r2; Mr[2] = -r1; Mr[3] = -r2; Mr[4] = 0; Mr[5] = r0; Mr[6] = r1; Mr[7] = -r0; Mr[8] = 0; // the point's move for a turn: Mr w_r, Mr = -[r]x
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { let s = 0; for (let c = 0; c < 3; c++) s += T.Hs[a * 3 + c] * Mr[c * 3 + b]; HM[a * 3 + b] = s; }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { H[a * 6 + b] += T.Hs[a * 3 + b]; H[a * 6 + 3 + b] += HM[a * 3 + b]; H[(3 + b) * 6 + a] += HM[a * 3 + b]; let s = 0; for (let c = 0; c < 3; c++) s += Mr[c * 3 + a] * HM[c * 3 + b]; H[(3 + a) * 6 + 3 + b] += s; }
    }
  }
  function rigidNewton(O, P, c0, c1, c2, M, I, F0, hh, L, wk) { // piece L's six rigid unknowns (a shift and a turn about its middle c), 8 Newton steps on the least G over rigid moves: the inertia's pull (M / hh^2, I / hh^2),
    // each contact's push and friction (tterm, at the point moved by the rigid move), the friction's secant stiffness in the matrix, and F0 (6 numbers: every other term's force on the rigid move at
    // w = 0, or null). The start's rigid stop (rigidStop: F0 null, the inertia's pull back toward the carried shape) and the end's rigid correction (rigidEnd, build 183) both take it. wk (build 187):
    // the sweep's whisker on each joint's turn (proc/blocks.js) times the piece's joints, on the turn's diagonal, so a piece on a line (a lone stick) has a turn to solve too: the end's correction
    const w = new Float64Array(6), H = new Float64Array(36), gg = new Float64Array(6), d = new Float64Array(6), Mr = new Float64Array(9), HM = new Float64Array(9);
    for (let it = 0; it < 8; it++) {
      H.fill(0); for (let a = 0; a < 3; a++) H[a * 7] = M / (hh * hh); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) H[(3 + a) * 6 + 3 + b] = I[a * 3 + b] / (hh * hh);
      for (let a = 0; a < 6; a++) { let s = F0 ? F0[a] : 0; for (let b = 0; b < 6; b++) s += H[a * 6 + b] * w[b]; gg[a] = s; }
      for (let a = 3; a < 6; a++) H[a * 7] += wk; // the whisker joins the matrix alone, as in the sweep: G has no term of it
      rigidRows(O, P, c0, c1, c2, w, gg, H, Mr, HM, L);
      solve6(H, gg, d); for (let a = 0; a < 6; a++) w[a] += d[a];
    }
    return w;
  }
  function rigidStop(O, x, q, hh) { // the shape x moved as a rigid body to the least G over rigid moves (the lab's rigid_stop): the inertia's pull back toward x, and each contact's push and friction (tterm, as in G).
    // 8 Newton steps on the move's 6 unknowns. Along a slide the friction is a steady force with no stiffness, so Newton's own matrix steps past the stop and back: the matrix takes the friction's secant stiffness (tterm's Hs)
    const ct = O.ct, n = O.n, m = O.m, P = points(O, x, ct, {}), N = P.n, lab = O.pc.lab, main = O.pc.main; let M = 0, c0 = 0, c1 = 0, c2 = 0; // build 138: the plane's own joints and contacts. A part that touches has no rigid stop of its own yet
    for (let i = 0; i < n; i++) { if (lab[i] !== main) continue; M += m[i]; c0 += m[i] * x[i * 3]; c1 += m[i] * x[i * 3 + 1]; c2 += m[i] * x[i * 3 + 2]; } c0 /= M; c1 /= M; c2 /= M;
    const I = new Float64Array(9); for (let i = 0; i < n; i++) { if (lab[i] !== main) continue; const r0 = x[i * 3] - c0, r1 = x[i * 3 + 1] - c1, r2 = x[i * 3 + 2] - c2, rr = r0 * r0 + r1 * r1 + r2 * r2, rv = [r0, r1, r2]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) I[a * 3 + b] += m[i] * ((a === b ? rr : 0) - rv[a] * rv[b]); }
    const w = rigidNewton(O, P, c0, c1, c2, M, I, null, hh, main, 0);
    qexp(w[3], w[4], w[5], qtmp, 0); qToM(qtmp, 0, Rm, 0);
    for (let i = 0; i < n; i++) { if (lab[i] !== main) continue; const r0 = x[i * 3] - c0, r1 = x[i * 3 + 1] - c1, r2 = x[i * 3 + 2] - c2; x[i * 3] = c0 + w[0] + Rm[0] * r0 + Rm[1] * r1 + Rm[2] * r2; x[i * 3 + 1] = c1 + w[1] + Rm[3] * r0 + Rm[4] * r1 + Rm[5] * r2; x[i * 3 + 2] = c2 + w[2] + Rm[6] * r0 + Rm[7] * r1 + Rm[8] * r2; qmul(qtmp, 0, q, i * 4, q, i * 4); qnorm(q, i * 4); }
  }
  function G(O, x, q, hh) { // the step's objective: the links' energy (each stick's contact in its own), the joints' planes, and the inertia's pull toward y
    const St = O.St, L = O.L; let E = 0;
    for (let k = 0; k < St.nL; k++) E += linkC(O, k, x, q).E;
    if (O.ct) for (let r = 0; r < O.ct.nj; r++) E += planeT(O.ct, r, x).E;
    for (let i = 0; i < O.n; i++) { const a = x[i * 3] - O.y[i * 3], b = x[i * 3 + 1] - O.y[i * 3 + 1], c = x[i * 3 + 2] - O.y[i * 3 + 2]; E += 0.5 * O.m[i] / (hh * hh) * (a * a + b * b + c * c); }
    if (O.airC) for (let i = 0; i < O.n; i++) E += airE(O, i, x, hh);
    return E;
  }
  // The air in a slot (spec 6; test/cpu_air.js gives the numbers). Each joint's force from the air at the slot's start joins the pull in the prediction y. The air's force also falls as a
  // joint speeds up along its paper's normal, by its own block C (N s/m, symmetric: xx, xy, xz, yy, yz, zz): F = F0 - C (v+ - v). With BDF2, v+ - v = (x+ - xh) / hh, where xh is the place at
  // which the joint keeps its speed, so that share joins the objective as (x - xh)^T C (x - xh) / (2 hh). A light joint's own damping time is shorter than a slot, so the step must hold it.
  function airE(O, J, x, hh) {
    const C = O.airC, o = J * 6, a = x[J * 3] - O.xh[J * 3], b = x[J * 3 + 1] - O.xh[J * 3 + 1], c = x[J * 3 + 2] - O.xh[J * 3 + 2];
    return 0.5 / hh * (C[o] * a * a + C[o + 3] * b * b + C[o + 5] * c * c + 2 * (C[o + 1] * a * b + C[o + 2] * a * c + C[o + 4] * b * c));
  }
  function airG(O, J, x, hh, g, go, H) { // its gradient into g[go..go + 2], and its block into the 6 by 6 H (when given)
    const C = O.airC, o = J * 6, a = x[J * 3] - O.xh[J * 3], b = x[J * 3 + 1] - O.xh[J * 3 + 1], c = x[J * 3 + 2] - O.xh[J * 3 + 2], ih = 1 / hh;
    g[go] += ih * (C[o] * a + C[o + 1] * b + C[o + 2] * c); g[go + 1] += ih * (C[o + 1] * a + C[o + 3] * b + C[o + 4] * c); g[go + 2] += ih * (C[o + 2] * a + C[o + 4] * b + C[o + 5] * c);
    if (H) { H[0] += ih * C[o]; H[1] += ih * C[o + 1]; H[2] += ih * C[o + 2]; H[6] += ih * C[o + 1]; H[7] += ih * C[o + 3]; H[8] += ih * C[o + 4]; H[12] += ih * C[o + 2]; H[13] += ih * C[o + 4]; H[14] += ih * C[o + 5]; }
  }
  function tie(O, x) { // two of the rounding's spreads in G at places x: each link's pull times an ulp of its length (f64: 2^-52); values closer than this are a tie (the GPU's rule, with f32's ulp)
    const St = O.St; let s = 0;
    for (let k = 0; k < St.nL; k++) { const bk = O.brk && k < St.nS ? O.brk[k] : 0; if (bk & 100) continue; const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], l = Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]), f = (k < St.nS ? (bk & 3) && l > St.L64[k] : l < St.L64[k]) ? 0 : St.k64[k] * (k < St.nS ? 1 : O.gl.share[k - St.nS]) * (l - St.L64[k]), u = 2.220446049250313e-16 * l; s += f * f * u * u; } // a snapped stick holds nothing, a cracked one holds push only, and a tie holds its share in pull only (frame.wgsl's noise)
    const ct = O.ct; // a contact's push times an ulp of its point's place, and its friction's force times the same
    if (ct) for (let r = 0; r < ct.nj + ct.ne; r++) { const T = r < ct.nj ? planeT(ct, r, x) : pointT(O, ct, r - ct.nj, x), J = r < ct.nj ? ct.jj[r] : St.lnk[ct.es[r - ct.nj] * 4], u = 2.220446049250313e-16 * Math.hypot(x[J * 3], x[J * 3 + 1], x[J * 3 + 2]), f2 = T.g[0] * T.g[0] + T.g[1] * T.g[1] + T.g[2] * T.g[2]; s += f2 * u * u; }
    return 2 * Math.sqrt(s);
  }
  const g6 = new Float64Array(6), H36 = new Float64Array(36), d6 = new Float64Array(6), jq = new Float64Array(4);
  function jointE(O, J, x, q, hh) { // joint J's own links' energy (their sticks' contacts in it), its own planes and its inertia
    const St = O.St, inc = St.inc; let E = 0;
    for (let e = inc[J]; e < inc[J + 1]; e++) E += linkC(O, inc[e] >> 1, x, q).E;
    const a = x[J * 3] - O.y[J * 3], b = x[J * 3 + 1] - O.y[J * 3 + 1], c = x[J * 3 + 2] - O.y[J * 3 + 2];
    return E + planesE(O, J, x) + 0.5 * O.m[J] / (hh * hh) * (a * a + b * b + c * c) + (O.airC ? airE(O, J, x, hh) : 0);
  }
  function solve6(H, g, out) { // out = -H^-1 g (Gauss elimination with partial pivots)
    const a = new Float64Array(42);
    for (let r = 0; r < 6; r++) { for (let c = 0; c < 6; c++) a[r * 7 + c] = H[r * 6 + c]; a[r * 7 + 6] = -g[r]; }
    for (let c = 0; c < 6; c++) {
      let p = c; for (let r = c + 1; r < 6; r++) if (Math.abs(a[r * 7 + c]) > Math.abs(a[p * 7 + c])) p = r;
      if (p !== c) for (let k = 0; k < 7; k++) { const t = a[c * 7 + k]; a[c * 7 + k] = a[p * 7 + k]; a[p * 7 + k] = t; }
      for (let r = c + 1; r < 6; r++) { const f = a[r * 7 + c] / a[c * 7 + c]; for (let k = c; k < 7; k++) a[r * 7 + k] -= f * a[c * 7 + k]; }
    }
    for (let r = 5; r >= 0; r--) { let s = a[r * 7 + 6]; for (let k = r + 1; k < 6; k++) s -= a[r * 7 + k] * out[k]; out[r] = s / a[r * 7 + r]; }
  }
  function solveN(A, b, out, N) { // out = A^-1 b (Gauss elimination with partial pivots), A N by N
    const a = new Float64Array(N * (N + 1));
    for (let r = 0; r < N; r++) { for (let c = 0; c < N; c++) a[r * (N + 1) + c] = A[r * N + c]; a[r * (N + 1) + N] = b[r]; }
    for (let c = 0; c < N; c++) {
      let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(a[r * (N + 1) + c]) > Math.abs(a[p * (N + 1) + c])) p = r;
      if (p !== c) for (let k = 0; k <= N; k++) { const t = a[c * (N + 1) + k]; a[c * (N + 1) + k] = a[p * (N + 1) + k]; a[p * (N + 1) + k] = t; }
      for (let r = c + 1; r < N; r++) { const f = a[r * (N + 1) + c] / a[c * (N + 1) + c]; for (let k = c; k <= N; k++) a[r * (N + 1) + k] -= f * a[c * (N + 1) + k]; }
    }
    for (let r = N - 1; r >= 0; r--) { let t = a[r * (N + 1) + N]; for (let k = r + 1; k < N; k++) t -= a[r * (N + 1) + k] * out[k]; out[r] = t / a[r * (N + 1) + r]; }
  }
  function sweep(O, hh) { // the joints by colors: each takes a Newton step on its own six unknowns, halved until its own energy goes down
    const St = O.St, C = O.B.colors, inc = St.inc, x = O.xc, q = O.qc, whisk = O.B.whisk;
    for (let c = 0; c < C.n; c++) for (let t = C.start[c]; t < C.start[c + 1]; t++) {
      const J = C.list[t], e0 = jointE(O, J, x, q, hh), x0 = x[J * 3], x1 = x[J * 3 + 1], x2 = x[J * 3 + 2]; jq[0] = q[J * 4]; jq[1] = q[J * 4 + 1]; jq[2] = q[J * 4 + 2]; jq[3] = q[J * 4 + 3];
      jointNewton(O, J, x, q, hh);
      const a4 = kinkLen(O, J, x, d6); let ok = false; // build 179: the fourth length lies at the first slide's turn along the step (kinkLen), when one comes before a quarter of it
      for (let tr = 0; tr < SV.halve; tr++) {
        const al = tr < 3 ? 1 / (1 << tr) : a4;
        x[J * 3] = x0 + al * d6[0]; x[J * 3 + 1] = x1 + al * d6[1]; x[J * 3 + 2] = x2 + al * d6[2]; qexp(al * d6[3], al * d6[4], al * d6[5], qtmp, 0); qmul(qtmp, 0, jq, 0, q, J * 4); qnorm(q, J * 4);
        if (jointE(O, J, x, q, hh) <= e0) { ok = true; break; }
      }
      if (!ok) { x[J * 3] = x0; x[J * 3 + 1] = x1; x[J * 3 + 2] = x2; q[J * 4] = jq[0]; q[J * 4 + 1] = jq[1]; q[J * 4 + 2] = jq[2]; q[J * 4 + 3] = jq[3]; }
    }
  }
  function kinkOf(u0, u1, u2, t0, t1, t2, n0, n1, n2, fr, fo, eps) { // build 179: a contact that slides (its move u from the slot's start, sideways on the normal n, at least eps), under a step t of its point:
    // the length of the step at which its slide comes nearest to none, where its friction's energy turns (tterm's f0 has its kink at no slide). A wheel's two ways each on their own (frOf). Infinity when it does not slide,
    // or the step takes it farther
    const un = u0 * n0 + u1 * n1 + u2 * n2, tn = t0 * n0 + t1 * n1 + t2 * n2; u0 -= un * n0; u1 -= un * n1; u2 -= un * n2; t0 -= tn * n0; t1 -= tn * n1; t2 -= tn * n2;
    if (fr[fo] !== fr[fo + 1] && (fr[fo + 2] !== 0 || fr[fo + 3] !== 0)) {
      tangents(n0, n1, n2, TB); const fa0 = fr[fo + 2] * TB[0] + fr[fo + 3] * TB[3], fa1 = fr[fo + 2] * TB[1] + fr[fo + 3] * TB[4], fa2 = fr[fo + 2] * TB[2] + fr[fo + 3] * TB[5], sa0 = n1 * fa2 - n2 * fa1, sa1 = n2 * fa0 - n0 * fa2, sa2 = n0 * fa1 - n1 * fa0;
      const ua = u0 * fa0 + u1 * fa1 + u2 * fa2, ta = t0 * fa0 + t1 * fa1 + t2 * fa2, uc = u0 * sa0 + u1 * sa1 + u2 * sa2, tc = t0 * sa0 + t1 * sa1 + t2 * sa2; let a = Infinity;
      if (Math.abs(ua) >= eps && ua * ta < 0) a = Math.min(a, -ua / ta);
      if (Math.abs(uc) >= eps && uc * tc < 0) a = Math.min(a, -uc / tc);
      return a;
    }
    const ut = u0 * t0 + u1 * t1 + u2 * t2, tt = t0 * t0 + t1 * t1 + t2 * t2;
    return u0 * u0 + u1 * u1 + u2 * u2 < eps * eps || !(ut < 0) || !(tt > 0) ? Infinity : -ut / tt;
  }
  function kinkLen(O, J, x, d) { // build 179: the fourth length of joint J's step d: where the first of its contacts' slides turns (kinkOf), when that comes before a quarter of the step, else an eighth.
    // Along a slide the friction is a steady force with no stiffness in its own block, so where the friction is strong against the joint's inertia Newton's step runs far past the slide's turn: in the nosedive
    // a 35 mg joint on its own, pressed with some 200 N, stepped some 33 m past it, an eighth of the step with it, and it stood where it was, sinking under the floor slot by slot (build 178). The energy
    // falls along the step up to that turn, so the fourth length lands there. A joint's planes, and the points of its sticks (its share of the step, by the point's weight on it)
    const ct = O.ct; let a = Infinity;
    if (ct) {
      for (let r = ct.first[J]; r < ct.first[J + 1]; r++) a = Math.min(a, kinkOf(x[J * 3] - ct.jx0[r * 3], x[J * 3 + 1] - ct.jx0[r * 3 + 1], x[J * 3 + 2] - ct.jx0[r * 3 + 2], d[0], d[1], d[2], ct.jn[r * 3], ct.jn[r * 3 + 1], ct.jn[r * 3 + 2], ct.jfr, r * 4, ct.eps));
      const St = O.St;
      for (let e = St.inc[J]; e < St.inc[J + 1]; e++) {
        const k = St.inc[e] >> 1; if (k >= St.nS || ct.srow[k] < 0) continue;
        const r = ct.srow[k], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[r], w = (St.inc[e] & 1) ? t : 1 - t, p = [0, 1, 2].map((c) => (1 - t) * x[i * 3 + c] + t * x[j * 3 + c] - ct.ex0[r * 3 + c]);
        a = Math.min(a, kinkOf(p[0], p[1], p[2], w * d[0], w * d[1], w * d[2], ct.en[r * 3], ct.en[r * 3 + 1], ct.en[r * 3 + 2], ct.pfr, 0, ct.eps));
      }
    }
    return a < 0.25 ? a : 0.125;
  }
  function jointNewton(O, J, x, q, hh) { // joint J's Newton step on its six unknowns into d6: its links (their sticks' points in them), its planes and its inertia
    const inc = O.St.inc, mi = O.m[J] / (hh * hh), whisk = O.B.whisk;
    g6.fill(0); H36.fill(0);
    for (let e = inc[J]; e < inc[J + 1]; e++) {
      const k = inc[e] >> 1, end = inc[e] & 1, L = linkC(O, k, x, q), o = end * 6;
      for (let r = 0; r < 6; r++) { g6[r] += L.g[o + r]; for (let s = 0; s < 6; s++) H36[r * 6 + s] += L.H[(o + r) * 12 + o + s]; }
    }
    if (O.ct) for (let r = O.ct.first[J]; r < O.ct.first[J + 1]; r++) { const T = planeT(O.ct, r, x); for (let a = 0; a < 3; a++) { g6[a] += T.g[a]; for (let b = 0; b < 3; b++) H36[a * 6 + b] += T.H[a * 3 + b]; } }
    for (let r = 0; r < 3; r++) { g6[r] += mi * (x[J * 3 + r] - O.y[J * 3 + r]); H36[r * 7] += mi; H36[(r + 3) * 7] += whisk; }
    if (O.airC) airG(O, J, x, hh, g6, 0, H36);
    solve6(H36, g6, d6);
  }
  function gradient(O, x, q, hh) { // the step's gradient at each joint: its links (in its own order, their sticks' contacts in them), its planes and its inertia
    const St = O.St, inc = St.inc, g = O.g;
    for (let J = 0; J < O.n; J++) {
      for (let r = 0; r < 6; r++) g[J * 6 + r] = 0;
      for (let e = inc[J]; e < inc[J + 1]; e++) { const L = linkC(O, inc[e] >> 1, x, q), o = (inc[e] & 1) * 6; for (let r = 0; r < 6; r++) g[J * 6 + r] += L.g[o + r]; }
      if (O.ct) for (let r = O.ct.first[J]; r < O.ct.first[J + 1]; r++) { const T = planeT(O.ct, r, x); for (let a = 0; a < 3; a++) g[J * 6 + a] += T.g[a]; }
      for (let r = 0; r < 3; r++) g[J * 6 + r] += O.m[J] / (hh * hh) * (x[J * 3 + r] - O.y[J * 3 + r]);
      if (O.airC) airG(O, J, x, hh, g, J * 6, null);
    }
  }
  function addBlock(A, o, H, r0, r1, r2, s0, s1, s2, w) { // A (6 by 6 at o) += w R(r)^T H R(s): H's 6 by 6 block between two joints' moves (a shift, then a turn), on the two bodies that carry them. R(r) is a body's shift and turn as the move of its point at r from its center
    const T = AB; for (let i = 0; i < 6; i++) { const a = H[i * 6], b = H[i * 6 + 1], c = H[i * 6 + 2]; T[i * 6] = a; T[i * 6 + 1] = b; T[i * 6 + 2] = c; T[i * 6 + 3] = H[i * 6 + 3] - b * s2 + c * s1; T[i * 6 + 4] = H[i * 6 + 4] + a * s2 - c * s0; T[i * 6 + 5] = H[i * 6 + 5] - a * s1 + b * s0; }
    for (let c = 0; c < 6; c++) { const a = T[c], b = T[6 + c], d = T[12 + c]; A[o + c] += w * a; A[o + 6 + c] += w * b; A[o + 12 + c] += w * d; A[o + 18 + c] += w * (T[18 + c] - r2 * b + r1 * d); A[o + 24 + c] += w * (T[24 + c] + r2 * a - r0 * d); A[o + 30 + c] += w * (T[30 + c] - r1 * a + r0 * b); }
  }
  const AB = new Float64Array(36), H6 = new Float64Array(36), KE = new Float64Array(36);
  function pieceOfBlocks(O) { // build 227 (particle/frame.wgsl's blkR): each block's own piece: the plane's, if it holds one of its joints, and else the one that holds most of its joints (the least label on a tie). And its center, the place of that piece's first joint in the block.
    // O.out: 1 for each joint that takes no part in the coarse correction: it is not in the step, or its block belongs to another piece. Such a joint moves by its own rigid fit and its sweeps. So every joint of the plane takes part, whatever broke off
    const B = O.B, lab = O.pc.lab, main = O.pc.main, gone = O.gone, own = O.own || (O.own = new Int32Array(B.nb)), at = O.ctr || (O.ctr = new Int32Array(B.nb));
    for (let b = 0; b < B.nb; b++) { let bn = 0, bl = 0; own[b] = -1; for (const i of B.joints[b]) { if (gone[i]) continue; let c = lab[i] === main ? 64 : 0; for (const j of B.joints[b]) if (!gone[j] && lab[j] === lab[i]) c++; if (c > bn || (c === bn && lab[i] < bl)) { bn = c; bl = lab[i]; own[b] = bl; at[b] = i; } } for (const i of B.joints[b]) O.out[i] = gone[i] || lab[i] !== own[b] ? 1 : 0; }
  }
  function coarse(O, hh, force, st) { // build 227 (proc/blocks.js; particle/frame.wgsl's blkR to blkZ): the coarse correction on fixed blocks. Each block moves as a rigid body, about its center (pieceOfBlocks). The matrix is the sum over what is on, as it stands in this round:
    // each joint's inertia, the air's damping on it and its contacts on its own block, and each link that crosses between two blocks on the turn and the shift of the one against the other, by the link's own block at its joint in the later one (as that joint's sweep
    // has it: a move of both blocks as one costs a link nothing). A contact's friction enters with its secant stiffness (tterm's Hs), as its force does. The blocks are solved together exactly, and a line search on G takes the length for each piece.
    // (force: the step's length given, as the GPU took it; st: the accept test's record of the correction and of G at every length)
    const n = O.n, St = O.St, x = O.xc, q = O.qc, g = O.g, dz = O.dz, B = O.B, M = O.bm, D = M.D, Y = M.Y, S = M.S, T = B.tab, at = B.at, ct = O.ct, own = O.own, ctr = O.ctr, out = O.out, H = H6, of = B.of, whisk = B.whisk, ih = 1 / hh;
    gradient(O, x, q, hh); D.fill(0); Y.fill(0); S.fill(0);
    const far = (i, b, c) => x[i * 3 + c] - x[ctr[b] * 3 + c]; // joint i's place from block b's center
    for (let i = 0; i < n; i++) { if (out[i]) continue; const b = of[i], r0 = far(i, b, 0), r1 = far(i, b, 1), r2 = far(i, b, 2), mi = O.m[i] * ih * ih; H.fill(0); H[0] = mi; H[7] = mi; H[14] = mi; H[21] = whisk; H[28] = whisk; H[35] = whisk;
      if (O.airC) { const C = O.airC, o = i * 6; H[0] += ih * C[o]; H[1] += ih * C[o + 1]; H[2] += ih * C[o + 2]; H[6] += ih * C[o + 1]; H[7] += ih * C[o + 3]; H[8] += ih * C[o + 4]; H[12] += ih * C[o + 2]; H[13] += ih * C[o + 4]; H[14] += ih * C[o + 5]; }
      if (ct) for (let r = ct.first[i]; r < ct.first[i + 1]; r++) { const t = planeT(ct, r, x); for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) H[a * 6 + c] += t.Hs[a * 3 + c]; }
      addBlock(D, 36 * b, H, r0, r1, r2, r0, r1, r2, 1);
      const o = i * 6, f0 = g[o], f1 = g[o + 1], f2 = g[o + 2]; Y[b * 6] -= f0; Y[b * 6 + 1] -= f1; Y[b * 6 + 2] -= f2; Y[b * 6 + 3] -= g[o + 3] + r1 * f2 - r2 * f1; Y[b * 6 + 4] -= g[o + 4] + r2 * f0 - r0 * f2; Y[b * 6 + 5] -= g[o + 5] + r0 * f1 - r1 * f0; }
    for (let b = 0; b < B.nb; b++) { if (!B.joints[b].some((i) => out[i] && !O.gone[i])) continue; for (const J of B.joints[b]) { if (out[J]) continue; // build 382 (particle/frame.wgsl's blkA): a link within the block to a joint that takes no part holds the block too, as a link to a point that stands
      for (let e = St.inc[J]; e < St.inc[J + 1]; e++) { const k = St.inc[e] >> 1, v = St.inc[e] & 1, i = St.lnk[k * 4 + 1 - v]; if (of[i] !== b || !out[i] || O.gone[i]) continue; const L = EN.link(St, k, x, q, O.L, St.kg, St.kt, O.gl, O.brk).H; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) H[r * 6 + c] = L[(v * 6 + r) * 12 + v * 6 + c]; const r0 = far(J, b, 0), r1 = far(J, b, 1), r2 = far(J, b, 2); addBlock(D, 36 * b, H, r0, r1, r2, r0, r1, r2, 1); } } }
    for (let e = 0; e < B.ne; e++) { const w = at.edge + 5 * e, a = T[w], b = T[w + 1], s = T[w + 2]; KE.fill(0); // edge e, from block a to the later block b: its links' stiffness on b's shift and turn against a's
      for (let t = T[w + 3]; t < T[w + 4]; t++) { const k = T[t] >> 1, end = T[t] & 1, j = St.lnk[k * 4 + end], i = St.lnk[k * 4 + 1 - end]; if (out[i] && out[j]) continue; const L = EN.link(St, k, x, q, O.L, St.kg, St.kt, O.gl, O.brk).H, one = out[i] || out[j], v = out[j] ? 1 - end : end, J = out[j] ? i : j, u = out[j] ? a : b; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) H[r * 6 + c] = L[(v * 6 + r) * 12 + v * 6 + c];
        const r0 = far(J, u, 0), r1 = far(J, u, 1), r2 = far(J, u, 2); addBlock(one ? D : KE, one ? 36 * u : 0, H, r0, r1, r2, r0, r1, r2, 1); } // a link to a joint that takes no part holds its other joint's block as a link to a point that stands
      const d0 = x[ctr[b] * 3] - x[ctr[a] * 3], d1 = x[ctr[b] * 3 + 1] - x[ctr[a] * 3 + 1], d2 = x[ctr[b] * 3 + 2] - x[ctr[a] * 3 + 2];
      addBlock(D, 36 * b, KE, 0, 0, 0, 0, 0, 0, 1); addBlock(D, 36 * a, KE, d0, d1, d2, d0, d1, d2, 1); addBlock(S, 36 * s, KE, d0, d1, d2, 0, 0, 0, -1); }
    if (ct) for (let r = 0; r < ct.ne; r++) { const k = ct.es[r], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], a = of[i], b = of[j], t = ct.et[r], P = pointT(O, ct, r, x), ri = [0, 1, 2].map((c) => far(i, a, c)), rj = [0, 1, 2].map((c) => far(j, b, c)); H.fill(0); for (let u = 0; u < 3; u++) for (let c = 0; c < 3; c++) H[u * 6 + c] = P.Hs[u * 3 + c]; // a stick's point: its joints share its move
      if (!out[i]) addBlock(D, 36 * a, H, ri[0], ri[1], ri[2], ri[0], ri[1], ri[2], (1 - t) * (1 - t)); if (!out[j]) addBlock(D, 36 * b, H, rj[0], rj[1], rj[2], rj[0], rj[1], rj[2], t * t); if (out[i] || out[j]) continue;
      if (a === b) { addBlock(D, 36 * a, H, ri[0], ri[1], ri[2], rj[0], rj[1], rj[2], t * (1 - t)); addBlock(D, 36 * a, H, rj[0], rj[1], rj[2], ri[0], ri[1], ri[2], t * (1 - t)); } else { const s = O.placeOf(a, b); if (s >= 0) addBlock(S, 36 * s, H, ri[0], ri[1], ri[2], rj[0], rj[1], rj[2], t * (1 - t)); else addBlock(S, 36 * O.placeOf(b, a), H, rj[0], rj[1], rj[2], ri[0], ri[1], ri[2], t * (1 - t)); } }
    for (let b = 0; b < B.nb; b++) if (own[b] < 0) for (let r = 0; r < 6; r++) D[36 * b + r * 7] = 1; // a block with no joint in the step
    FBF.blocks.solve(B, M);
    for (let i = 0; i < n; i++) { const o = i * 6; if (out[i]) { dz.fill(0, o, o + 6); continue; } const b = of[i], r0 = far(i, b, 0), r1 = far(i, b, 1), r2 = far(i, b, 2), w0 = Y[b * 6 + 3], w1 = Y[b * 6 + 4], w2 = Y[b * 6 + 5]; dz[o] = Y[b * 6] + w1 * r2 - w2 * r1; dz[o + 1] = Y[b * 6 + 1] + w2 * r0 - w0 * r2; dz[o + 2] = Y[b * 6 + 2] + w0 * r1 - w1 * r0; dz[o + 3] = w0; dz[o + 4] = w1; dz[o + 5] = w2; }
    return alongPieces(O, x, q, hh, force, st, piecesOf(O, 1)); // build 188: each piece its own length, a lone joint too
  }
  function coarseAt(O, x, q, hh) { O.xc.set(x); O.qc.set(q); pieceOfBlocks(O); coarse(O, hh, 0); return O.dz.slice(); } // build 185: the coarse correction from the places x and turns q with the slot's y and contacts, no step taken (the unit test's look)
  function rigidEnd(O, x, q, hh, force, st) { // build 183 (Tony's A, 2026-12-17: "Find where the crushed plane's weight goes, and fix the push that friction uses, so every crash comes to rest"): the end's
    // rigid correction. In the whole splat's crumpled plane every coarse correction was refused: the levels' rest stiffness, turned by each cell's best fit, no longer matched sticks that the crash
    // had turned within their cells, and its correction stretched them (0.36 J at length 1, for 2 uJ of fall). The sweeps alone move the whole plane too slowly, so each slot ended where it began, 2 N
    // of the plane's weight held by the solve that stopped short, 0.05 N in the floor's springs, and the friction (mu times those springs) let the plane slide on at 1 m/s for seconds. Here, after the
    // last sweep, the plane's six rigid unknowns are solved on G itself: the inertia's pull toward y and every other term's force (the step's gradient, its contacts taken out), and each contact's
    // push and friction at its moved point (rigidNewton, as the start's rigid stop), then taken as a correction on the coarse correction's own line (along). Links within the plane hold no energy
    // in a rigid move, so a refused coarse correction no longer holds the plane off the floor.
    // Build 187 (Tony's A, 2026-12-17, 13:36): each piece of two joints or more takes its own (rigidMove), and its own length on its own line (alongPieces): the pieces share no link and no contact,
    // so G is a sum over them. Build 186's nosedive left the nose's piece (2.5 g) to slide at 1.4 m/s for 3 s, where its friction stops it in 0.3 s. force: each piece's length, as the GPU took
    // them (an array by label), or none. It returns the plane's length, and O.lineL holds each piece's (NaN for a joint that is no such piece's label)
    rigidMove(O, x, q, hh); return alongPieces(O, x, q, hh, force, st, [...O.rig.keys()]);
  }
  function piecesOf(O, least) { // build 188: the labels of the pieces with least joints or more that are not gone, in order
    const n = O.n, lab = O.pc.lab, gone = O.gone, cnt = new Int32Array(n), out = [];
    for (let i = 0; i < n; i++) if (!gone[i]) cnt[lab[i]]++;
    for (let i = 0; i < n; i++) if (lab[i] === i && cnt[i] >= least) out.push(i);
    return out;
  }
  function rigidPieces(O) { return piecesOf(O, 2); } // build 187: the pieces that take the end's rigid correction: two joints or more (a lone joint's own sweep is its whole solve)
  function rigidMove(O, x, q, hh) { // the end's rigid move into O.dz (rigidEnd's), from the places x and turns q with the slot's y and contacts (O.y, O.ct): the accept test runs it on the GPU's own places too.
    // Build 187: each piece's own (rigidPieces), its middle and inertia from its own joints, and its own contacts; O.rig holds each piece's [w (6), c (3), joints] by its label
    const ct = O.ct, n = O.n, m = O.m, lab = O.pc.lab, gone = O.gone, g = O.g, dz = O.dz, Ls = rigidPieces(O), whisk = O.B.whisk;
    gradient(O, x, q, hh); dz.fill(0); O.rig = new Map();
    const P = points(O, x, ct, {});
    for (const L of Ls) {
      let M = 0, c0 = 0, c1 = 0, c2 = 0, nj = 0;
      for (let i = L; i < n; i++) { if (lab[i] !== L || gone[i]) continue; M += m[i]; c0 += m[i] * x[i * 3]; c1 += m[i] * x[i * 3 + 1]; c2 += m[i] * x[i * 3 + 2]; nj++; }
      if (!(M > 0)) continue; c0 /= M; c1 /= M; c2 /= M;
      const I = new Float64Array(9), F0 = new Float64Array(6);
      for (let i = L; i < n; i++) { if (lab[i] !== L || gone[i]) continue; const r0 = x[i * 3] - c0, r1 = x[i * 3 + 1] - c1, r2 = x[i * 3 + 2] - c2, rr = r0 * r0 + r1 * r1 + r2 * r2, rv = [r0, r1, r2];
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) I[a * 3 + b] += m[i] * ((a === b ? rr : 0) - rv[a] * rv[b]);
        const f0 = g[i * 6], f1 = g[i * 6 + 1], f2 = g[i * 6 + 2]; F0[0] += f0; F0[1] += f1; F0[2] += f2; F0[3] += r1 * f2 - r2 * f1 + g[i * 6 + 3]; F0[4] += r2 * f0 - r0 * f2 + g[i * 6 + 4]; F0[5] += r0 * f1 - r1 * f0 + g[i * 6 + 5]; }
      const Tc = new Float64Array(6); rigidRows(O, P, c0, c1, c2, new Float64Array(6), Tc, null, null, null, L); for (let a = 0; a < 6; a++) F0[a] -= Tc[a]; // the contacts' own share of the gradient, out
      const w = rigidNewton(O, P, c0, c1, c2, M, I, F0, hh, L, nj * whisk);
      O.rig.set(L, [w[0], w[1], w[2], w[3], w[4], w[5], c0, c1, c2, nj]);
      for (let i = L; i < n; i++) { if (lab[i] !== L || gone[i]) continue; const r0 = x[i * 3] - c0, r1 = x[i * 3 + 1] - c1, r2 = x[i * 3 + 2] - c2;
        dz[i * 6] = w[0] + w[4] * r2 - w[5] * r1; dz[i * 6 + 1] = w[1] + w[5] * r0 - w[3] * r2; dz[i * 6 + 2] = w[2] + w[3] * r1 - w[4] * r0; dz[i * 6 + 3] = w[3]; dz[i * 6 + 4] = w[4]; dz[i * 6 + 5] = w[5]; } // the rigid move, its turn to first order
    }
    return dz;
  }
  function pieceSums(O, x, q, hh, Ls, ties) { // build 187: G of each piece in Ls at the places x and turns q, by its label (a Map): its links (each by its first joint's piece, its stick's contact in it), its
    // joints' planes, its joints' inertia and air. ties: each piece's tie band instead (tie's terms by piece). The pieces share no link and no contact, so these add up to G and to tie
    const St = O.St, n = O.n, lab = O.pc.lab, out = new Map(), ct = O.ct;
    for (const L of Ls) out.set(L, 0);
    const add = (L, v) => { const o = out.get(L); if (o !== undefined) out.set(L, o + v); };
    if (ties) {
      for (let k = 0; k < St.nL; k++) { const bk = O.brk && k < St.nS ? O.brk[k] : 0; if (bk & 100) continue; const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], l = Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]), f = (k < St.nS ? (bk & 3) && l > St.L64[k] : l < St.L64[k]) ? 0 : St.k64[k] * (k < St.nS ? 1 : O.gl.share[k - St.nS]) * (l - St.L64[k]), u = 2.220446049250313e-16 * l; add(lab[i], f * f * u * u); }
      if (ct) for (let r = 0; r < ct.nj + ct.ne; r++) { const T = r < ct.nj ? planeT(ct, r, x) : pointT(O, ct, r - ct.nj, x), J = r < ct.nj ? ct.jj[r] : St.lnk[ct.es[r - ct.nj] * 4], u = 2.220446049250313e-16 * Math.hypot(x[J * 3], x[J * 3 + 1], x[J * 3 + 2]); add(lab[J], (T.g[0] * T.g[0] + T.g[1] * T.g[1] + T.g[2] * T.g[2]) * u * u); }
      for (const L of Ls) out.set(L, 2 * Math.sqrt(out.get(L)));
      return out;
    }
    for (let k = 0; k < St.nL; k++) add(lab[St.lnk[k * 4]], linkC(O, k, x, q).E);
    if (ct) for (let r = 0; r < ct.nj; r++) add(lab[ct.jj[r]], planeT(ct, r, x).E);
    for (let i = 0; i < n; i++) { const a = x[i * 3] - O.y[i * 3], b = x[i * 3 + 1] - O.y[i * 3 + 1], c = x[i * 3 + 2] - O.y[i * 3 + 2]; add(lab[i], 0.5 * O.m[i] / (hh * hh) * (a * a + b * b + c * c) + (O.airC ? airE(O, i, x, hh) : 0)); }
    return out;
  }
  function alongPieces(O, x, q, hh, force, st, Ls) { // build 187: each piece's line along its own part of the correction O.dz: G of each piece in Ls at the lengths 1, 1/2, ... 1/16, all moved at once,
    // and each piece's longest length that does not raise its own G past its own tie (pieceSums). Build 188: the coarse correction's line too (every piece), and the end's rigid correction's
    // (rigidMove's pieces). force: one length for every piece, or each piece's (an array by label, as the GPU took them). O.lineL: each piece's length (NaN for a joint that is no listed piece's label)
    const n = O.n, dz = O.dz, lab = O.pc.lab, rl = new Float64Array(n).fill(NaN), at = new Float64Array(n);
    const move = (a) => { for (let i = 0; i < n; i++) { const al = a(i); for (let r = 0; r < 3; r++) O.xt[i * 3 + r] = x[i * 3 + r] + al * dz[i * 6 + r]; qexp(al * dz[i * 6 + 3], al * dz[i * 6 + 4], al * dz[i * 6 + 5], qtmp, 0); qmul(qtmp, 0, q, i * 4, O.qt, i * 4); qnorm(O.qt, i * 4); } };
    const given = typeof force === 'number' && !st, G0 = given ? null : pieceSums(O, x, q, hh, Ls), t0 = given ? null : pieceSums(O, x, q, hh, Ls, true), Gs = []; // (build 247: a length that is given needs no search)
    if (!given) for (let a = 1, t = 0; t < SV.lineHalve; t++, a *= 0.5) { move(() => a); Gs.push([a, pieceSums(O, O.xt, O.qt, hh, Ls)]); }
    if (st) { st.dz.push(dz.slice()); st.tries.push(Gs.map(([a, M]) => [a, new Map([...M].map(([L, v]) => [L, v - G0.get(L)]))])); st.t0.push(t0); }
    for (const L of Ls) {
      let al = 0;
      if (force !== undefined && force !== null) al = typeof force === 'number' ? force : (force[L] || 0); else for (const [a, M] of Gs) if (M.get(L) <= G0.get(L) + t0.get(L)) { al = a; break; }
      rl[L] = al;
    }
    for (let i = 0; i < n; i++) at[i] = Number.isNaN(rl[lab[i]]) ? 0 : rl[lab[i]];
    move((i) => at[i]); x.set(O.xt); q.set(O.qt); O.lineL = rl;
    const mn = rl[O.pc.main]; return Number.isNaN(mn) ? 0 : mn;
  }
  function pieceLineAt(O, x, q, dz, hh, as, L) { // build 187: piece L's G at each length in as along its part of the correction dz from the places x and turns q (the accept test's check of the GPU's line),
    // and its tie band at x with f32's ulp (2^29 times f64's, as tie)
    const n = O.n, lab = O.pc.lab, out = { G: [], tie32: pieceSums(O, x, q, hh, [L], true).get(L) * 536870912 };
    for (const a of as) { for (let i = 0; i < n; i++) { const al = lab[i] === L ? a : 0; for (let r = 0; r < 3; r++) O.xt[i * 3 + r] = x[i * 3 + r] + al * dz[i * 6 + r]; qexp(al * dz[i * 6 + 3], al * dz[i * 6 + 4], al * dz[i * 6 + 5], qtmp, 0); qmul(qtmp, 0, q, i * 4, O.qt, i * 4); qnorm(O.qt, i * 4); } out.G.push(pieceSums(O, O.xt, O.qt, hh, [L]).get(L)); }
    return out;
  }
  function lineAt(O, x, q, dz, hh, as) { // G at each length in as along the correction dz (6 a joint: place, turn) from the places x and turns q, with the slot's y, contacts and glue (the accept test's check
    // of the GPU's line), and tie's band at x with f32's ulp (2^29 times f64's, as the band grows with the ulp)
    const n = O.n, out = { G: [], tie32: tie(O, x) * 536870912 };
    for (const a of as) { for (let i = 0; i < n; i++) { for (let r = 0; r < 3; r++) O.xt[i * 3 + r] = x[i * 3 + r] + a * dz[i * 6 + r]; qexp(a * dz[i * 6 + 3], a * dz[i * 6 + 4], a * dz[i * 6 + 5], qtmp, 0); qmul(qtmp, 0, q, i * 4, O.qt, i * 4); qnorm(O.qt, i * 4); } out.G.push(G(O, O.xt, O.qt, hh)); }
    return out;
  }
  const F = new Float64Array(19), dq = new Float64Array(3);
  function leavePart(O, r) { // build 152 (spec 5.4; particle/frame.wgsl's pieL): the piece with the label r leaves the step. Each of its joints is gone: it stands where it is, with no motion
    // and no history, and the step holds it from the next slot on. Each stick with such a joint takes the mark 64, so the page draws it no more. The pieces' generation goes up, so the CPU
    // reads the structure. The plane does not leave, and a number that is no piece's label does nothing
    const St = O.St, n = O.n, lab = O.pc.lab;
    if (lab[r] !== r || r === O.pc.main) return;
    const was = O.gone[r];
    for (let i = r; i < n; i++) if (lab[i] === r) { O.gone[i] = 1; for (let c = 0; c < 3; c++) { O.v[i * 3 + c] = 0; O.vm[i * 3 + c] = 0; O.xm[i * 3 + c] = O.x[i * 3 + c]; O.w[i * 3 + c] = 0; } }
    for (let k = 0; k < St.nS; k++) if (lab[St.lnk[k * 4]] === r || lab[St.lnk[k * 4 + 1]] === r) O.brk[k] |= 64;
    for (let s = 0; s < St.nQ; s++) { const m = O.brk[St.nS + s], t = St.nS + 2 * s + (m & EN.OTHER ? 1 : 0); if (m >= EN.ACROSS && (lab[St.lnk[t * 4]] === r || lab[St.lnk[t * 4 + 1]] === r)) O.brk[St.nS + s] = 255; } // build 221: a stick across goes with the joint that it ends at
    if (!was) O.pc.gen++;
    FBF.frame.masses(St, O.brk, O.m, O.vane); // build 170 (masJ): a stick that left takes its half off the joint on the plane
  }
  function buildPart(O, p, ang, mat) { // (mat, build 262: the material of a paper square, proc/loot.js's MAT; none: paper) builds 154 and 155 (spec 5.4; particle/frame.wgsl's grwA, grwS and grwB; Tony, 2026-12-13: what is missing is repaired in place, one part at a time: "stick stick
    // stick stick stick paper stick stick"). The part p is built: a stick k as k, a paper square s as sticks + s.
    // A stick that is not built (the mark 64) with both ends on the plane is glued where its ends stand: no mark, and no flow in its glue's history. With one end on the plane and its other
    // end gone, it brings that joint. The joint takes the place, the turn and the whole history of a point that is fixed to the frame of the stick's end on the plane: the place and the
    // place a slot before (through that end's turn now and a slot before), the velocities there (the end's own, and its turn's rate across the stick), the turn and its last step. So
    // BDF2 predicts the joint as it predicts its stick's other end. The joint's other sticks are not built yet (severed and not shown), and its squares that left with its part have every
    // edge loose. So what shows is what holds. A paper square whose four corners stand on the plane and whose sticks all hold is whole in its place.
    // Each step that names a part raises the generation, so the CPU reads the structure, and starts the pieces' search again: a part that is built changes links, and the marks' counts may
    // stay as they were (a joint that comes severs as many sticks as it mends; the finding of build 155: a search that ran on gave the plane's label to joints that were still gone).
    // Build 168: ang, the slot's four flap angles (rad), or none for flat strips. A flap spar's new joint stands along the spar's rest as this slot's flap turns it (flapJoin).
    // Returns 1 when a joint came, 0 when a part was built with no new joint, -1 when nothing was built
    const St = O.St, nS = St.nS, lnk = St.lnk, P = St.pos, lab = O.pc.lab, main = O.pc.main, gone = O.gone, x = O.x, q = O.q, per = O.gs.length / nS, here = (j) => !gone[j] && lab[j] === main;
    const rot = (Q, o, r) => { const qa = Q[o], qb = Q[o + 1], qc = Q[o + 2], qw = Q[o + 3], tx = 2 * (qb * r[2] - qc * r[1]), ty = 2 * (qc * r[0] - qa * r[2]), tz = 2 * (qa * r[1] - qb * r[0]); return [r[0] + qw * tx + (qb * tz - qc * ty), r[1] + qw * ty + (qc * tx - qa * tz), r[2] + qw * tz + (qa * ty - qb * tx)]; };
    // Build 382 (Tony, 2026-12-30, 11:37: "There isn't a way to keep the optimization but boot the states before the cheap math?"): a part that brings no new joint only adds links. So the two pieces that it joins are one from this step on, under the lower of their labels (one). A search that runs goes on, and the rounds
    // that are left take the new link in: its counts lose what the part takes out of them (less), so that a break in the same step still starts it again. Up to build 381 each part began the search anew. She glues a stick in every second step on the float, and the search needs three, so a joint that she had glued long ago still counted as a piece of its own:
    // it fell away from the plane by 0.7 mm in each step of a flight, its glue broke again, and the solve with one round flew apart
    let out = -1, pure = false; const pc = O.pc, less = (m, stick) => { if (!pc.run || pc.cnt[0] < 0) return; pc.cnt = pc.cnt.slice(); if (stick) { pc.cnt[0] -= (m & 1) + ((m >> 1) & 1) + ((m & 4) ? 4096 : 0); pc.cnt[2] -= (m >> 5) & 1; } else { const u = m & 15 & ~(m >> 4); pc.cnt[1] -= (u & 1) + ((u >> 1) & 1) + ((u >> 2) & 1) + ((u >> 3) & 1); if (m & EN.SPLIT) pc.cnt[0] -= 4096; } },
      one = (la, lb) => { if (la === lb) return; const lo = Math.min(la, lb), hi = Math.max(la, lb); for (let i = 0; i < O.n; i++) if (lab[i] === hi) lab[i] = lo; if (pc.main === hi) pc.main = lo; pc.count--; }, even = (s) => [1, 2, 3].every((e) => lab[St.sq[s * 8 + e]] === lab[St.sq[s * 8]]);
    if (p < nS) {
      const a = lnk[p * 4], b = lnk[p * 4 + 1], j = here(a) && gone[b] ? b : here(b) && gone[a] ? a : -1;
      if (O.brk[p] !== 0 && (j >= 0 || (!gone[a] && !gone[b] && !(O.brk[p] & OFF)))) { // build 218: any two joints in the step, on the plane or on a part that broke off and hangs in its place on the spider's webs. Build 156: a stick with any mark, so also a damaged stick of the plane (a cracked end, a snap, a severed tack), which is mended where its ends stand. Build 189: not one that stands too far off its design to glue (the mark 128, offs)
        if (j >= 0) {
          const o = j === a ? b : a, fj = flapJoin(St, p, o === a ? 0 : 1, [P[j * 4] - P[o * 4], P[j * 4 + 1] - P[o * 4 + 1], P[j * 4 + 2] - P[o * 4 + 2]], ang), r0 = fj.r, om = [O.w[o * 3] / O.dtp, O.w[o * 3 + 1] / O.dtp, O.w[o * 3 + 2] / O.dtp];
          qexp(-O.w[o * 3], -O.w[o * 3 + 1], -O.w[o * 3 + 2], qtmp, 0); qmul(qtmp, 0, q, o * 4, qbp, 0); qnorm(qbp, 0); // the end's turn a slot before
          const rr = rot(q, o * 4, r0), rm = rot(qbp, 0, r0), cr = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], vr = cr(om, rr), vq = cr(om, rm);
          for (let c = 0; c < 3; c++) { x[j * 3 + c] = x[o * 3 + c] + rr[c]; O.xm[j * 3 + c] = O.xm[o * 3 + c] + rm[c]; O.v[j * 3 + c] = O.v[o * 3 + c] + vr[c]; O.vm[j * 3 + c] = O.vm[o * 3 + c] + vq[c]; O.w[j * 3 + c] = O.w[o * 3 + c]; }
          if (fj.q) { qmul(q, o * 4, fj.q, 0, q, j * 4); qnorm(q, j * 4); } else for (let c = 0; c < 4; c++) q[j * 4 + c] = q[o * 4 + c]; // (build 168: a flap spar's new joint turns with its flap)
          for (let k = 0; k < nS; k++) if (k !== p && (lnk[k * 4] === j || lnk[k * 4 + 1] === j)) O.brk[k] |= 32 | 64; // its other sticks are not built yet
          for (let s = 0; s < St.nQ; s++) if ((St.sq[s * 8] === j || St.sq[s * 8 + 1] === j || St.sq[s * 8 + 2] === j || St.sq[s * 8 + 3] === j) && O.pap[s * PP + 3] === 11 && O.brk[nS + s] < EN.ACROSS) O.brk[nS + s] = 255; // paper that left with its part is not there (build 156: the mark of a square that is not built)
          gone[j] = 0; lab[j] = main; O.und[j] = 1; // build 208: it may stand under the ground (touch)
        }
        const whole = (O.brk[p] & 68) === 0; if (j < 0) { pure = true; less(O.brk[p], true); one(lab[a], lab[b]); } O.brk[p] = 0; O.gs.fill(0, p * per, (p + 1) * per); O.gsm.fill(0, p * per, (p + 1) * per); O.cnt[p] = ((O.cnt[p] + 1) & 0xfff) | (mat || (whole && (O.cnt[p] & 0x1000)) ? 0x1000 : 0); /* (mat: the Hundred Ants are this stick) */ // build 190: a build rolls new dice for its glue (grwS)
        out = j >= 0 ? 1 : 0;
      }
    } else if (p - nS >= St.nQ) { // build 221: a stick across the bare square s, as the part sticks + squares + 2 s + w: along its tie w (proc/energy.js's ACROSS). What is on the square goes in the same step: paper, or another stick
      const s = (p - nS - St.nQ) >> 1, w = (p - nS - St.nQ) & 1, holds = (k) => k === FBF.frame.NONE || (O.brk[k] & 100) === 0;
      if (s < St.nQ && !(O.poff[s] & 2) && [0, 1, 2, 3].every((e) => !gone[St.sq[s * 8 + e]] && holds(St.sq[s * 8 + 4 + e]))) { pure = even(s); less(O.brk[nS + s], false); O.brk[nS + s] = 255 | EN.ACROSS | (w ? EN.OTHER : 0); O.cnt[nS + s] = (O.cnt[nS + s] + 1) & 0xfff; out = 0; }
    } else {
      const s = p - nS, holds = (k) => k === FBF.frame.NONE || (O.brk[k] & 100) === 0;
      if (!O.poff[s] && [0, 1, 2, 3].every((e) => !gone[St.sq[s * 8 + e]] && holds(St.sq[s * 8 + 4 + e]))) { pure = even(s); less(O.brk[nS + s], false); O.brk[nS + s] = 0; // build 192: not a square that would peel again (the paper's flag)
         clear(O.pap, s * PP); O.cnt[p] = ((O.cnt[p] + 1) & 0xfff) | ((mat || 0) << 12); out = 0; } // build 190: and new dice for its seams
    }
    pc.gen++; if (!(pure && pc.run)) pc.cnt = [-1, -1, -1]; // the generation, and counts that no summary gives: the search starts again in this step (searchStep; grwB)
    FBF.frame.masses(St, O.brk, O.m, O.vane); // build 170 (particle/frame.wgsl's masJ, after grwS): each joint's mass from its built parts, so a part's mass comes with it
    return out;
  }
  function takePart(O, p) { // build 158 (spec 5.4; particle/frame.wgsl's grwS, grwB and pieG; Tony, 2026-12-15: "reconfigured one piece at a time after its been broken, then built again"). The
    // part p comes off the plane: a stick k as k, a paper square s as sticks + s. A stick of the plane with both of its ends on the plane and no paper on it is not built from now on (the
    // mark 96, as the sticks that a new joint's arrival leaves). Paper lies on a stick where a square's edge on it is not peeled, so the paper comes off first. An end with no built stick
    // left goes with it, as a piece of its own (build 205). An end that the plane's label names stays in the step until the pieces' search ends, which takes it out (searchStep; pieG): builds 158 to 204 left every
    // such end to the search, and in a speed build, with a part in every step, no search ended. A paper square that is there
    // has no paper from now on (the mark 255: the paper's rule gives it the kind of a square that left). The generation goes up and the pieces' search starts again, as at a join.
    // Returns 0 when the part came off, or -1 when nothing came off
    const St = O.St, nS = St.nS, lnk = St.lnk, lab = O.pc.lab, gone = O.gone;
    let out = -1;
    if (p < nS) {
      const a = lnk[p * 4], b = lnk[p * 4 + 1];
      let free = (O.brk[p] & 64) === 0 && !gone[a] && !gone[b]; // build 218: a stick of a part that broke off too, while it hangs in the plane's webs
      for (let s = 0; s < St.nQ && free; s++) { const m = O.brk[nS + s]; if (m !== 255) for (let e = 0; e < 4; e++) if (St.sq[s * 8 + 4 + e] === p && (((m >> e) & 1) === 0 || m >= EN.ACROSS)) free = false; } // (build 221: nor a stick at the edge of a square with a stick across: that one comes off first)
      if (free) { O.brk[p] = 32 | 64; out = 0;
        for (const j of [a, b]) { if (lab[j] === j) continue; let held = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !held; e++) { const k = St.inc[e] >> 1; if (k < nS && (O.brk[k] & 64) === 0) held = true; } if (held) continue;
          gone[j] = 1; lab[j] = j; for (let c = 0; c < 3; c++) { O.v[j * 3 + c] = 0; O.vm[j * 3 + c] = 0; O.xm[j * 3 + c] = O.x[j * 3 + c]; O.w[j * 3 + c] = 0; } } }
    } else if (p - nS < St.nQ && O.brk[p] !== 255) { O.brk[p] = 255; out = 0; }
    O.pc.gen++; O.pc.cnt = [-1, -1, -1];
    FBF.frame.masses(St, O.brk, O.m, O.vane); // build 170 (masJ): a part that came off takes its mass with it. An end with no built part keeps its mass until the search takes it out
    return out;
  }
  const qbp = new Float64Array(4);
  function shareAt(x, y, z, vm, k2) { // build 326 (particle/frame.wgsl's shareAt; Tony, 2026-12-29: "It's really jarring how the speed drops too near trees."): the share of the plane's mass that comes on behind a contact at (x, y, z) from its middle: 1 / (1 + b^2 / k2), with b the way at which the plane's middle passes the contact on its way vm, and k2 the square of how far its mass lies from the middle.
    // A nose has all of it behind it. A wing's tip has a fifth: the plane swings round the contact and flies on. Up to build 323 the whole of the middle's speed counted at every contact: a wing's tip that brushed a trunk took 176 slots, and an outer wing 411
    const v2 = vm[0] * vm[0] + vm[1] * vm[1] + vm[2] * vm[2]; if (!(v2 > 1e-12) || !(k2 > 1e-12)) return 1; const a = x * vm[0] + y * vm[1] + z * vm[2]; return k2 / (k2 + Math.max(0, x * x + y * y + z * z - a * a / v2)); }
  function step(O, inp) { // one slot; inp holds acc (3 numbers: the pull, gravity in it in a world), kick (3 numbers, or null), set (a velocity for every joint, or null), flap (the four flap angles, or none), cut (the place of a cut's plane, or none)
    const n = O.n, h = (inp.far ? 2 : 1) / FBF.TIME.rate, // inp.far (build 287): two steps that need no more go as one slot of twice the time (proc/keeper.js's far). The slot before or after it may have another time, so BDF2 takes its weights for the two times (bdf): no restart
      St = O.St, x = O.x, v = O.v, y = O.y, W = O.W, tr = { b: -1, al: [], als: [], rl: 0, G: [], dt: h, contacts: 0, sub: false, restart: false, hold: false, j: 0 }; // inp.catch: the catch is on
    if (O.brk && inp.leave !== undefined && inp.leave !== null && inp.leave < n) leavePart(O, inp.leave); // build 152: a leave that names a joint's number names that joint's piece (pieL), at the step's start: the step holds the part from this slot on
    if (O.brk && inp.take !== undefined && inp.take !== null) tr.took = takePart(O, inp.take); // build 158: a take (grwS, grwB), the part that the input names. A step with a take builds none
    else if (O.brk && inp.build !== undefined && inp.build !== null) tr.joined = buildPart(O, inp.build, inp.flap, inp.mat); // builds 154 and 155: a join (grwA, grwS, grwB), the part that the input names, at the step's start, after a leave of the same step
    if (inp.cut !== undefined && inp.cut !== null) { // the double tap's cut (build 141; particle/frame.wgsl's cutS): every stick of the plane that crosses the chordwise plane at inp.cut along the design's span snaps, before the slot reads the breaks
      const x0 = Math.fround(inp.cut), lab = O.pc.lab, main = O.pc.main;
      for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if ((St.pos[i * 4] - x0) * (St.pos[j * 4] - x0) < 0 && lab[i] === main && lab[j] === main) O.brk[k] |= 4; }
    }
    O.hd = inp.holds || null; // build 237: the birds' holds (the step's words 92 to 107)
    O.has = inp.word ? inp.word >> 4 : 0; // build 253: the paper squares that a plane of this size has (proc/stands.js's word)
    O.floats = !!inp.reel; O.rigS = inp.reel === true ? 1 : inp.reel || 0; { const bx = inp.box && inp.box[7] > 0.5 ? inp.box : null; if (O.brk && (bx || O.floats || O.rigged)) tr.webs = putWebs(O, bx, O.floats); O.rigged = O.floats; } // build 231: her webs on the chunk in this box. Build 239: while the float carries the plane in each step, and once more after it, so no stick stays free
    setFlap(O, inp.flap || null);
    // a kick changes the marked joints' velocities at the slot's start, now and in BDF2's history (v- + dv), so the momentum changes by exactly the kick's. It leaves the places' history and the
    // glue's as they were: a kick changes speeds, not places. Moved as if the joints had always moved so, the history held a motion that the glue never saw: the glue stopped the kicked joints
    // within the slot, and BDF2 threw them back at half the kick's speed (or, with the glue's history from those places, let them run on and break 24 glued ends at 3 m/s). A set starts a new state:
    // every joint at the set velocity as if it had always moved so (a throw, or home at rest), and the glue's history the bends now
    if (inp.kick) for (let i = 0; i < n; i++) if (inp.kickOn ? inp.kickOn.indexOf(i) >= 0 : St.vel[i * 4 + 3] > 0.5) // kickOn: the two joints of a gun's kick
      for (let c = 0; c < 3; c++) { v[i * 3 + c] += inp.kick[c]; O.vm[i * 3 + c] += inp.kick[c]; }
    if (inp.set) { O.dtp = h; O.kindp = 0; O.ghNow = true; O.caught = false; O.quiet = 0; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { v[i * 3 + c] = inp.set[c]; O.vm[i * 3 + c] = inp.set[c]; O.xm[i * 3 + c] = x[i * 3 + c] - h * inp.set[c]; } } // a set's history: a slot of h, as the GPU's throw (frame.wgsl's pre)
    const free = inp.calm === 1; let rolls = inp.calm === 2, idle = false; // build 247 (the step's word 71 at 1; proc/keeper.js's calm): the plane flies free, so the step looks for no contact, starts at the carried shape, and takes the whole of its one coarse correction (particle/frame.wgsl's flies). 2: it rolls or rests: in a slot with no impact it starts there too, and takes the whole of its correction (rolls)
    let dt = h, hold = O.caught, touched = false; O.ct = null;
    const air = inp.air || null, pull = air ? (i) => inp.acc[i % 3] + air.f[i] / O.m[(i / 3) | 0] : (i) => inp.acc[i % 3]; // inp.air: each joint's force from the air (f, N) and its damping block (c), from test/cpu_air.js
    if (W) { // the contacts on the slot's implicit Euler move; one that comes in faster than the stop speed makes the slot an impact's, h / 2^j, with the contacts on its own move
      for (let i = 0; i < n * 3; i++) y[i] = x[i] + h * v[i] + h * h * pull(i);
      let ct = free ? null : touch(O, x, y, h); touched = !!ct; let jImp = 0, impact = false; // impact (build 182): a contact comes in faster than the stop speed (particle/frame.wgsl's tdecide)
      const jr = O.kindp >= 1 && O.kindp <= SV.touch.fine ? O.kindp - 1 : 0; // build 180, the floor's reach: after an impact's substeps the slot's time grows back at most twofold a slot (the slot before was
      // BDF2 at h / 2^kindp). A crash leaves the frame ringing on the impact's own time, and a slot of h right after it let the solve drive a joint 37 mm through the floor with no contact (particle/frame.wgsl's tdecide)
      if (ct) {
        if (inp.catch && ct.ground) hold = true; // the catch (Tony's call A at build 119): with the catch on, the first slot whose move reaches the ground holds the plane where it is, and so does every slot after it until home
        const mine = (J) => O.pc.lab[J] === O.pc.main, mid = (J, nv, p, i, q, j) => mine(J) ? -(nv[0] * vm[0] + nv[1] * vm[1] + nv[2] * vm[2]) * shareAt(p * x[i * 3] + q * x[j * 3] - xm[0], p * x[i * 3 + 1] + q * x[j * 3 + 1] - xm[1], p * x[i * 3 + 2] + q * x[j * 3 + 2] - xm[2], vm, k2) : -Infinity; // build 208 (particle/frame.wgsl's tdecide): the plane's middle is the plane's own pieces', and its speed counts for the plane's own contacts alone. Before, a lost
        // part's contact took the plane's speed too: a square that only lay on the ground made every slot an impact's while the plane flew on
        const along = (L, nv) => (L ? nv[0] * L.v[0] + nv[1] * L.v[1] + nv[2] * L.v[2] : 0); // a limb's own speed along the normal: the approach is the speed against it
        let fast = -Infinity, M = 0, k2 = 0; const vm = [0, 0, 0], xm = [0, 0, 0]; // each contact's approach: the faster of its point's speed into its plane and the plane's middle's, of which the share counts that comes on behind the contact (shareAt)
        for (let i = 0; i < n; i++) { if (!mine(i)) continue; M += O.m[i]; for (let c = 0; c < 3; c++) { vm[c] += O.m[i] * v[i * 3 + c]; xm[c] += O.m[i] * x[i * 3 + c]; } } for (let c = 0; c < 3; c++) { vm[c] /= M; xm[c] /= M; } for (let i = 0; i < n; i++) if (mine(i)) for (let c = 0; c < 3; c++) { const d = x[i * 3 + c] - xm[c]; k2 += O.m[i] * d * d / M; }
        for (let r = 0; r < ct.nj; r++) { if (ct.leg[r] || ct.js[r]) continue; const J = ct.jj[r], nv = ct.jn.subarray(r * 3, r * 3 + 3); fast = Math.max(fast, Math.max(-(nv[0] * v[J * 3] + nv[1] * v[J * 3 + 1] + nv[2] * v[J * 3 + 2]), mid(J, nv, 1, J, 0, J)) + along(ct.jm[r], nv)); }
        for (let e = 0; e < ct.ne; e++) { if (ct.esoft[e]) continue; const k = ct.es[e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[e], nv = ct.en.subarray(e * 3, e * 3 + 3); let a = 0; for (let c = 0; c < 3; c++) a -= nv[c] * ((1 - t) * v[i * 3 + c] + t * v[j * 3 + c]); fast = Math.max(fast, Math.max(a, mid(i, nv, 1 - t, i, t, j)) + along(ct.em[e], nv)); }
        impact = fast > W.stop && !hold; if (impact) rolls = false;
        if (impact) { // an impact (build 122): the slot is h / 2^j, the longest in which each approaching contact moves at most its height over its plane at the slot's start, or one
          // margin once it is within the margin: dt <= max(s0, margin) / v, v its approach. The hit's solve keeps up with the hit only while it moves that little in a slot: with h / 5 its 2 rounds
          // ended 3 to 10 mm from the converged solve (Newton's), with h / 40 at 5 m/s within 0.3 mm
          let dmax = Infinity;
          for (let r = 0; r < ct.nj; r++) { if (ct.leg[r] || ct.js[r]) continue; const J = ct.jj[r], nv = ct.jn.subarray(r * 3, r * 3 + 3); const va = Math.max(-(nv[0] * v[J * 3] + nv[1] * v[J * 3 + 1] + nv[2] * v[J * 3 + 2]), mid(J, nv, 1, J, 0, J)) + along(ct.jm[r], nv); if (va > 0) dmax = Math.min(dmax, Math.max(nv[0] * x[J * 3] + nv[1] * x[J * 3 + 1] + nv[2] * x[J * 3 + 2] - ct.jc[r], W.margin) / va); }
          for (let e = 0; e < ct.ne; e++) { if (ct.esoft[e]) continue; const k = ct.es[e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[e], nv = ct.en.subarray(e * 3, e * 3 + 3); let a = 0, s0 = -ct.ec[e]; for (let c = 0; c < 3; c++) { a -= nv[c] * ((1 - t) * v[i * 3 + c] + t * v[j * 3 + c]); s0 += nv[c] * ((1 - t) * x[i * 3 + c] + t * x[j * 3 + c]); } const va = Math.max(a, mid(i, nv, 1 - t, i, t, j)) + along(ct.em[e], nv); if (va > 0) dmax = Math.min(dmax, Math.max(s0, W.margin) / va); }
          jImp = FBF.world.slotOf(h, dmax);
        }
      }
      tr.j = hold ? 0 : Math.max(jImp, jr, ct && !impact ? 0 : Math.min(inp.js || 0, SV.touch.fine)); // a held slot (the catch) is a slot of h. Build 181: inp.js, the slow motion's least kind (h / 2^js; proc/clock.js's kind, the step's word 41). Build 182: none in a slot that rests on a contact with no impact (particle/frame.wgsl's tdecide)
      if (tr.j > 0) { dt = h / Math.pow(2, tr.j); for (let i = 0; i < n * 3; i++) y[i] = x[i] + dt * v[i] + dt * dt * pull(i); ct = free ? null : touch(O, x, y, dt); tr.sub = true; } // a substep: its contacts on its own move
      O.ct = ct;
      O.ys.set(y); // build 180: the move that the search took, for its search again after each round
    } else if ((inp.js || 0) > 0 && !hold) { tr.j = Math.min(inp.js, SV.touch.fine); dt = h / Math.pow(2, tr.j); tr.sub = true; } // build 181: with no world the slow motion's kind alone sets the slot (particle/frame.wgsl's tdecide runs in every step)
    idle = inp.calm === 3 && !touched && !O.ct && !hold && O.quiet >= QUIET; // build 385 (particle/frame.wgsl's F_CALM): 3, a step that is ready for a hit (the page sends it so near a tree): while nothing touches, now and in the QUIET slots before, it takes the one round of a step that rolls. The first contact ends that, also one that the round itself finds
    // build 175: a slot of h whose move touches (the step's move finds a contact, and no impact makes it a substep) is implicit Euler, the step of a plane that sits, rolls, rocks or lands slowly.
    // BDF2 assumes a smooth path over its last slots, and a contact that comes or goes within a slot of h breaks that: its history carried a landing's stop and a lift's release into the next slots,
    // and a plane that rocked on its wheels gained energy at each landing and each lift (the sit test at ring 4: 3 mJ in 2 s, 8 mJ with no friction). Implicit Euler holds no history and loses
    // energy at every contact, as grass and soil do. An impact's substeps stay BDF2 (Tony at build 117: "I think euller is right out, we want a nice springy crunch"): they follow a fast hit a
    // margin a slot. Build 284: a contact that gives, a leg's wire or the turf's blades, lasts many slots, so its path is smooth and the slot keeps BDF2. Implicit Euler took the wreck's whole wobble out within 0.2 s
    // kind: the slot's own step for the levels (proc/levels.js's kinds): j for BDF2 at h / 2^j (2/3 h / 2^j), fine + 1 for implicit Euler at h (h). A held slot is BDF2's at h
    const euler = touched && !hold && !tr.sub && hard(O.ct), kind = euler ? SV.touch.fine + 1 : hold || !tr.sub ? 0 : tr.j;
    if (kind !== O.kindp && !hold) { // a slot whose step differs from the slot's before (its time or its way), and BDF2 restarts there (build 122; at build 119 only the slot back at h): its history
      // becomes each joint moving at its own velocity over a slot of dt, its turns at their own rates. BDF2 holds the last slots' changes in its history, and over a longer slot it would spend the
      // substeps' pushes at the speed they gave (the barely throw gained 13% of its energy as it left the arm). So every BDF2 slot runs with w = 1, and the levels hold one kind for each slot's
      // step. Build 175: a BDF2 slot after an implicit Euler slot restarts too, so a lift's release stays out of BDF2's history (implicit Euler reads none)
      for (let i = 0; i < n * 3; i++) { O.xm[i] = x[i] - dt * v[i]; O.vm[i] = v[i]; O.w[i] *= dt / O.dtp; }
      O.dtp = dt; tr.restart = true;
    }
    // a held slot: a slot of h, the glue's flow held where it is, the plane predicted where it is with no pull and no turn, and no motion at its end
    const B = hold ? bdf(h, h) : euler ? EULER : bdf(dt, O.dtp), hh = dt / B.a0; tr.dt = dt; tr.hh = hh; O.hhb = hh; tr.hold = hold; tr.euler = euler; tr.contacts = O.ct ? O.ct.nj + O.ct.ne : 0; O.kind = kind;
    glueRest(O, B, hh, O.ghNow ? 'now' : hold ? 'hold' : tr.restart ? 'restart' : 'own', dt);
    const gone = O.gone; // build 152: the step holds a joint of a part that left as the catch holds the plane: predicted where it is, with no pull, no air and no turn (predict)
    for (let i = 0; i < n * 3; i++) y[i] = hold || gone[(i / 3) | 0] ? x[i] : -(B.a1 * x[i] + B.a2 * O.xm[i]) / B.a0 - dt / (B.a0 * B.a0) * (B.a1 * v[i] + B.a2 * O.vm[i]) + hh * hh * pull(i); // BDF2's prediction: the solve takes the step hh = dt / a0 from it
    O.airC = air && !hold ? air.c : null; if (O.airC) for (let i = 0; i < n * 3; i++) O.xh[i] = (dt * v[i] - B.a1 * x[i] - B.a2 * O.xm[i]) / B.a0; // where each joint keeps its speed over the slot
    if (O.airC) for (let i = 0; i < n; i++) if (gone[i]) O.airC.fill(0, i * 6, i * 6 + 6); // no damping from the air on a joint that left
    const sc = hold ? 0 : dt / O.dtp; // each turn where its last slot's turn points, scaled to this slot's time
    for (let i = 0; i < n; i++) { const s1 = gone[i] ? 0 : sc; qexp(s1 * O.w[i * 3], s1 * O.w[i * 3 + 1], s1 * O.w[i * 3 + 2], qtmp, 0); qmul(qtmp, 0, O.q, i * 4, O.qy, i * 4); qnorm(O.qy, i * 4); }
    fitCarry(O, x, O.q, y, O.xt, O.qt); // the start: on the line from the shape carried rigidly toward y (and stopped by the contacts as a rigid body), to y
    if (O.ct) rigidStop(O, O.xt, O.qt, hh);
    const main = O.pc.main, all = O.pc.count > 1 ? piecesOf(O, 1) : [main], apiece = all.length > 1, bOf = (p) => p / (SV.start - 1), to = (b) => { for (let i = 0; i < n; i++) { const bi = b(i); for (let c = 0; c < 3; c++) O.xc[i * 3 + c] = O.xt[i * 3 + c] + bi * (y[i * 3 + c] - O.xt[i * 3 + c]); qlog(O.qy, i * 4, O.qt, i * 4, dq, 0); qexp(bi * dq[0], bi * dq[1], bi * dq[2], qtmp, 0); qmul(qtmp, 0, O.qt, i * 4, O.qc, i * 4); qnorm(O.qc, i * 4); } };
    // build 208 (particle/frame.wgsl's startG and pick): the plane takes the point of its own least G, and what broke off takes the point of theirs, as the two share no link and no contact. One point for both let a lost part that hit the ground press the standing plane into it, and the plane
    // sprang back: its legs broke beside a falling wing's end. tr.G, low, t1, b: the plane's; tr.Go, bo: the others'
    const others = (S) => { let v = 0; for (const L of all) if (L !== main) v += S.get(L); return v; }; tr.Go = [];
    if (hold || tr.j > 0) rolls = false; if (free || rolls || idle) { tr.b = 0; tr.bo = 0; } else { for (let p = 0; p < SV.start; p++) { to(() => bOf(p)); if (apiece) { const S = pieceSums(O, O.xc, O.qc, hh, all); tr.G.push(S.get(main)); tr.Go.push(others(S)); } else tr.G.push(G(O, O.xc, O.qc, hh)); }
    const T1 = apiece ? pieceSums(O, y, O.qy, hh, all, true) : null, low = Math.min(...tr.G), t1 = apiece ? T1.get(main) : tie(O, y); // the least G, and among its ties the point nearest y (the free motion)
    for (let p = 0; p < SV.start; p++) if (tr.G[p] <= low + t1) tr.b = bOf(p);
    tr.low = low; tr.t1 = t1; tr.bo = tr.b; if (apiece) { let v = 0; for (const L of all) if (L !== main) v += T1.get(L) * T1.get(L); tr.t1o = Math.sqrt(v); tr.lowo = Math.min(...tr.Go); for (let p = 0; p < SV.start; p++) if (tr.Go[p] <= tr.lowo + tr.t1o) tr.bo = bOf(p); } }
    if (inp.path) { tr.b = inp.path.b; tr.bo = apiece && inp.path.bo !== undefined ? inp.path.bo : tr.b; } // inp.path: the start's points and each round's step as the GPU took them (the accept test's contact check)
    { const lab = O.pc.lab; to((i) => (lab[i] === main ? tr.b : tr.bo)); }
    const st = inp.keep ? (tr.st = { start: O.xc.slice(), sweep: [], dz: [], tries: [], t0: [], line: [] }) : null; // inp.keep: the solve's places at each stage, each round's correction and its G at every length
    if (inp.stop === 'start') return tr; // (a check of the GPU's parts stops here, or after the first sweep or coarse correction)
    pieceOfBlocks(O); // build 227: each block's own piece, once a slot
    for (let r = 0, rn = inp.calm === 1 || inp.calm === 2 ? 1 : SV.rounds; r < rn && !(r > 0 && idle); r++) { // (build 244: calm: free flight, one round of the solve. Build 247: and 2, a plane that rolls or rests)
      if (st) (st.cts || (st.cts = [])).push(O.ct); // build 180: the contacts that each round takes
      if (rn > 1 && !idle) sweep(O, hh); if (st) st.sweep.push(O.xc.slice()); if (inp.stop === 'sweep') return tr; // build 253: a step that flies free, rolls or rests leaves its first sweep out (particle/engine.js's preAt)
      tr.al.push(coarse(O, hh, inp.path ? (inp.path.als ? inp.path.als[r] : inp.path.al[r]) : free || rolls || idle ? 1 : undefined, st)); tr.als.push(O.lineL); if (st) st.line.push(O.xc.slice()); if (inp.stop === 'coarse') return tr; // build 188: inp.path.als, each round's lengths by label (else al: one length for every piece)
      if (W && !free) { const c2 = touch(O, x, O.ys, dt, O.xc); if (c2) { O.ct = c2; idle = false; } } // build 180, the floor's reach: the contacts again, on the free move and the solve's own move so far (particle/frame.wgsl's touchJ, touchS and tdecide at D.a.x 2).
      // The slot keeps its time and its kind. A joint that the solve drove into a plane that the free move missed meets it in the rounds after, and its point's stop at the end
    }
    tr.contacts = O.ct ? O.ct.nj + O.ct.ne : 0; // build 180: the contacts that the slot ended with
    sweep(O, hh); if (st) st.last = O.xc.slice(); // (build 166: and the places after the last sweeps, before the end's fit)
    if (O.ct && !hold && inp.calm !== 2) { const rs = st ? (st.rigid = { dz: [], tries: [], t0: [] }) : null; tr.rl = rigidEnd(O, O.xc, O.qc, hh, inp.path ? inp.path.rls : undefined, rs); tr.rls = O.lineL; } // build 187: inp.path.rls, each piece's length by its label // build 183: the end's rigid correction (rigidEnd), in a slot that touches
    if (O.ct) { O.xt.set(O.xc); O.qt.set(O.qc); } else fitCarry(O, O.xc, O.qc, y, O.xt, O.qt); // without contacts the solve's forces are internal: each piece's shape goes where it best fits y
    for (let i = 0; i < n * 3; i++) { const vn = hold ? 0 : (B.a0 * O.xt[i] + B.a1 * x[i] + B.a2 * O.xm[i]) / dt; O.xm[i] = x[i]; O.vm[i] = hold ? 0 : v[i]; x[i] = O.xt[i]; v[i] = vn; }
    for (let i = 0; i < n; i++) { if (hold) { O.w[i * 3] = 0; O.w[i * 3 + 1] = 0; O.w[i * 3 + 2] = 0; } else qlog(O.qt, i * 4, O.q, i * 4, O.w, i * 3); for (let c = 0; c < 4; c++) O.q[i * 4 + c] = O.qt[i * 4 + c]; }
    if (W) for (let i = 0; i < n; i++) O.und[i] = !O.unN[i] ? 0 : St.gearKind && St.gearKind[i] ? Math.max(0, O.und[i] - dt * W.legRise) : 1; else O.und.fill(0); // build 208: a joint out of the ground touches it as every joint does. Build 212: a new leg's share of the weight grows
    limbsMove(O, dt, hold); O.sink.fill(0); if (O.ct && !hold) tr.pressed = restart(O, dt); // a pressed point stops along its plane's normal, now and in the history
    flow(O, hh); // the glue's flows at the slot's end, before the breaks (the bend test does not read them, but the next slot's guess does)
    O.dtp = dt; O.kindp = kind; O.caught = hold; O.quiet = hold || O.ct ? 0 : Math.min(QUIET, O.quiet + 1); tr.idle = idle; // (idle: it took one round, and nothing came)
    tr.breaks = O.brk ? breaks(O) : 0; // O.brk null: a check against the lab, which has no breaks
    if (O.brk && air && (inp.reel || (inp.box && inp.box[7] > 0.5))) looseTurns(O, FBF.cpuAir.quatOf(air.R), air.homes); // build 218 (build 231: in the air too, while she works on a chunk)
    if (O.brk) offs(O); // build 189: the sticks that stand too far off their design to glue (particle/frame.wgsl's offs, after marks)
    if (O.brk) tr.over = over(O, dt, !!air, inp.wind || null); // build 190: overspeed (particle/frame.wgsl's over, after press)
    if (O.brk) tr.rock = rocks(O, inp.rock || null, inp.acc, dt); // build 243: the raven's stones (particle/frame.wgsl's rockS, after over and before papS)
    if (O.brk) paper(O, dt, inp.acc, inp.wind || null, inp.leave); // build 148: the paper's flaps, after the slot's breaks and before the pieces' search (particle/frame.wgsl's papS). inp.leave (build 150): the number of what leaves the step in this slot
    if (O.brk) searchStep(O); // the pieces, after the slot's breaks (build 138)
    O.trace.push(tr);
    return tr;
  }
  function restart(O, dt) { // after the solve (spec 5.7, build 119): a point pressed into its plane (past it at the slot's end) keeps no motion along the plane's normal, now and in BDF2's history, which
    // restarts along it. BDF2 holds a motion's last change in its history: a point stopped at a plane would fly back (half its speed at once, more after), and a loose joint bounces higher at each
    // touch. Each pressed point's normal motion goes by an impulse at the point, shared by its joints' weights and masses (a joint's plane: the joint; a stick's point: 1 - t and t on its ends), for
    // the velocity now, the velocity in the history and the move over the slot. One pass in order: the joints' planes in the joints' order, then the sticks' points in the sticks' order, the first
    // PRESS of them (particle/frame.wgsl's press). Points that share a joint are each exact in their turn
    const ct = O.ct, St = O.St, x = O.x, m = O.m, R = [];
    for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r], nv = ct.jn.subarray(r * 3, r * 3 + 3), s = nv[0] * x[J * 3] + nv[1] * x[J * 3 + 1] + nv[2] * x[J * 3 + 2] - ct.jc[r]; if (s < 0) { if (ct.leg[r]) { if (ct.leg[r] === 1) O.sink[J] = -s / nv[2]; } else R.push([J, J, 1, 0, nv, ct.jm[r]]); } }
    for (let e = 0; e < ct.ne; e++) { const k = ct.es[e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], t = ct.et[e], nv = ct.en.subarray(e * 3, e * 3 + 3); let s = -ct.ec[e]; for (let c = 0; c < 3; c++) s += nv[c] * ((1 - t) * x[i * 3 + c] + t * x[j * 3 + c]); if (s < 0) R.push([i, j, 1 - t, t, nv, ct.em[e]]); }
    const N = Math.min(R.length, PRESS), d = O.dm;
    for (let a = 0; a < 3 * O.n; a++) d[a] = x[a] - O.xm[a]; // the move over the slot
    for (let p = 0; p < N; p++) {
      const [i, j, wi, wj, nv, L] = R[p], vw = L ? nv[0] * L.v[0] + nv[1] * L.v[1] + nv[2] * L.v[2] : 0, A = wi * wi / m[i] + (i === j ? 0 : wj * wj / m[j]);
      for (const V of [O.v, O.vm, d]) {
        let u = 0; for (let c = 0; c < 3; c++) u += nv[c] * (wi * V[i * 3 + c] + wj * V[j * 3 + c]);
        const lam = ((vw && V === d ? vw * dt : vw) - u) / A; for (let c = 0; c < 3; c++) { V[i * 3 + c] += wi * lam * nv[c] / m[i]; if (i !== j) V[j * 3 + c] += wj * lam * nv[c] / m[j]; }
      }
    }
    for (let a = 0; a < 3 * O.n; a++) O.xm[a] = x[a] - d[a];
    return N;
  }
  function glueJ(O) { // build 230 (Tony, 2026-12-24, 22:01: "I want it to shatter clean kinda without breaking the bulk so much in a light crash", and 22:23: "some splintering was desirable to keep the carnage feel and blow some panels around"; particle/frame.wgsl's glueJ):
    // the glue at each joint is one lump, from the marks at the slot's start. O.jb: how many ends of the built sticks there let go (a snapped or a severed stick counts at both of its joints, a wire of the gear at none). While no end let go, each end holds PHYS.build.glue.whole times its strength,
    // and then each end that is left cracked times (holdOf). So a sound joint takes more, a joint that starts to go goes whole, and the load leaves its neighbors. O.thru: 1 when all of its ends let go: then it holds no paper either (build 234; in builds 230 and 231 60% of them did it, and in a hard crash the plane lost its strength with its paper)
    const St = O.St, inc = St.inc;
    for (let j = 0; j < O.n; j++) { let on = 0, off = 0; for (let e = inc[j]; e < inc[j + 1]; e++) { const k = inc[e] >> 1; if (k >= St.nS || St.wire[k]) continue; const m = O.brk[k]; if (m & 64) continue; if (m & (36 | (1 << (inc[e] & 1)))) off++; else on++; } O.jb[j] = off; O.thru[j] = off > 0 && on === 0 ? 1 : 0; }
  }
  function holdOf(O, j) { const g = FBF.PHYS.build.glue; return O.jb[j] ? g.cracked : g.whole; } // how many times its strength each glued end at joint j holds
  function brkOf(O, k, out) { // stick k's break tests at the slot's end (particle/frame.wgsl's marks): out = [each end's bend less its break bend (each end's own, FBF.frame.share), the push's moment
    // less the wood's (the push of its contact between its joints times t (1 - t) L), the push, t, the pull less the weaker glued end's grip, that end (0: i, 1: j), and (build 186) its push along its length less PHYS.build.pushSnap]. A test is past when its number
    // is 0 or more, and NaN where it does not apply (a broken end, no contact, a glued end already broken). The grip: the glue wraps each end one stick width deep (Tony's call 1B at build 112),
    // so it holds the four sides and the end grain in pull, its strength times a^2 (4 + the end grain's share), with each end's scatter (particle/engine.js's worldData packs the same)
    const St = O.St, C = FBF.PHYS.build, bb = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width), mw = C.rupture * Math.pow(C.stick.width, 3) / 6, grip = C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain), x = O.x, ct = O.ct, m = O.brk[k];
    const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], dx = x[j * 3] - x[i * 3], dy = x[j * 3 + 1] - x[i * 3 + 1], dz = x[j * 3 + 2] - x[i * 3 + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz), hi = holdOf(O, i), hj = holdOf(O, j); // hi, hj (build 230): by the glue that is left at each joint
    bends(St, k, x, O.q, bq, O.er); // the bend test (Tony's call 3A at build 121): a glued end breaks at the same bend at any rate
    for (let end = 0; end < 2; end++) {
      if (m & (1 << end)) { out[end] = NaN; continue; }
      out[end] = Math.hypot(bq[end * 3], bq[end * 3 + 1], bq[end * 3 + 2]) - bb * FBF.frame.share(St.die[k], end, O.cnt[k]) * (end ? hj : hi);
    }
    out[5] = NaN; out[6] = NaN;
    if (!(m & 3)) { const si = FBF.frame.share(St.die[k], 0, O.cnt[k]) * hi, sj = FBF.frame.share(St.die[k], 1, O.cnt[k]) * hj; out[5] = St.k64[k] * (l - St.L64[k]) - grip * Math.min(si, sj); out[6] = si <= sj ? 0 : 1; } // both ends glued: the pull lets go of the weaker end
    out[7] = St.k64[k] * (St.L64[k] - l) - C.pushSnap; // build 186 (Tony's A of 2026-12-16, 22:54): the push along its length, k (L - l), a glued stick's and a cracked one's alike (a cracked end holds push)
    out[2] = NaN; out[3] = 0; out[4] = 0;
    if (ct && ct.srow[k] >= 0) { const r = ct.srow[k], t = ct.et[r], s = ct.en[r * 3] * ((1 - t) * x[i * 3] + t * x[j * 3]) + ct.en[r * 3 + 1] * ((1 - t) * x[i * 3 + 1] + t * x[j * 3 + 1]) + ct.en[r * 3 + 2] * ((1 - t) * x[i * 3 + 2] + t * x[j * 3 + 2]) - ct.ec[r], f = ct.ek[r] * Math.max(0, -s); out[2] = f * t * (1 - t) * St.L64[k] - mw; out[3] = f; out[4] = t; }
    return out;
  }
  function bitten(O, k) { if (O.hd) for (let h = 0; h < 2; h++) if (O.hd[8 * h] > 0.5 && Math.round(O.hd[8 * h]) === k + 1) return [O.hd[8 * h + 1], O.hd[8 * h + 2]]; return null; } // build 237 (particle/frame.wgsl's bitten): a bird's hold on part k: the beak's place there and its most pull (N)
  function biteOf(O, k, m, li, lj, t, F, out) { // build 237 (particle/frame.wgsl's biteOf has the reasons): what a beak's pull F at the share t of stick k breaks, its glued ends li and lj (rad) before their break bend. out: the pulls (N) at which its end i, its end j and the wood under the beak give, for the lab
    const St = O.St, C = FBF.PHYS.build, L = St.L64[k], a2 = C.stick.width * C.stick.width, kg = St.kg * FBF.frame.glueF(O.hhb || 2 / (3 * FBF.TIME.rate)), gi = !(m & 1), gj = !(m & 2), oi = t * L / kg, oj = (1 - t) * L / kg, mw = C.rupture * Math.pow(C.stick.width, 3) / 6;
    if (gi && gj) { const c = 2 / (St.k64[k] * a2), ai = c * L * t * (1 - t) * (2 - t), aj = c * L * t * (1 - t) * (1 + t), p = 1 + 2 * c * kg, q = c * kg, d = p * p - q * q, ui = (p * ai - q * aj) / d, uj = (p * aj - q * ai) / d, w = L * t * (1 - t) - kg * ((1 - t) * ui + t * uj), fi = Math.max(li, 0) / ui, fj = Math.max(lj, 0) / uj, fw = mw / w;
      if (out) { out[0] = fi; out[1] = fj; out[2] = fw; } if (F < Math.min(fi, fj, fw)) return 0; if (fw < Math.min(fi, fj)) return 4; return fi <= fj ? 1 | (F * oj >= lj ? 2 : 0) : 2 | (F * oi >= li ? 1 : 0); }
    return (gi && F * oi >= li ? 1 : 0) | (gj && F * oj >= lj ? 2 : 0);
  }
  function biteEdges(O, s, t, F) { // build 237 (particle/frame.wgsl's biteEdges has the reasons): the edges of paper square s that a beak's pull F peels in the slot
    const St = O.St, m = O.brk[St.nS + s], g = Math.round(t) & 3, on = [0, 1, 2, 3].map((e) => { const q = St.sq[s * 8 + 4 + e]; return q !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (O.brk[q] & 36) === 0; }); let o = 0;
    for (let e = 0; e < 4; e++) { const next = !on[(e + 1) & 3] || !on[(e + 3) & 3]; if (!on[e] || (e !== g && !next)) continue; const sh = FBF.frame.seam(St.die[St.nS + 2 * s + (e >> 1)], e & 1, O.cnt[St.nS + s]); if (F >= FBF.frame.peel * sh * sh * (next ? 2 * FBF.PHYS.build.stick.width : St.L64[St.sq[s * 8 + 4 + e]])) o |= 1 << e; }
    return o;
  }
  const pv = new Float64Array(3), pu = new Float64Array(3), pr = new Float64Array(3); 
  function peelOf(O, s, out) { // square s's peel tests at the slot's end (particle/frame.wgsl's peel): out[e] = edge e's peel less the paper's peel energy (J/m^2), past when 0 or more, and NaN where
    // it does not apply (peeled, its stick snapped, or its stick's glue gone at both ends: the stick then turns with the paper). out[4 + e] holds its pull per width, out[8 + e] cos a, out[12 + e] how
    // far the paper leaves the face outward (sin a). Tony at build 110: the paper's outermost layer peels, and the glue left keeps its place. Kendall's peel: a pull P per width that leaves the glue
    // at the angle a peels at P (1 - cos a) = the peel energy. The pull across an edge comes from the strips of the ties' fields that meet it with their other edge glued, each half a strip's stress
    // (2 k (l - L) / d in pull, and none in push: Tony at build 117), and a is the angle between the paper, from the edge to the far edge's middle, and its stick's glued face, turned by the turns at the stick's glued ends. The paper
    // covers the face's outside (Tony at build 111), so it peels only when it leaves the face outward: a paper that turns the other way wraps around the stick's edge. The inputs are the breaks at
    // the slot's start (O.brk before this slot's breaks)
    const St = O.St, C = FBF.PHYS.build, x = O.x, q = O.q, m = O.brk[St.nS + s], c = (e) => St.sq[s * 8 + (e & 3)], ed = (e) => St.sq[s * 8 + 4 + (e & 3)];
    const a = [0, 1, 2, 3].map((e) => (ed(e) !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (O.brk[ed(e)] & 36) === 0 ? 1 : 0)), sg = [0, 1].map((w) => { const k = St.nS + 2 * s + w, i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; return Math.max(0, 2 * St.k64[k] * (Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]) - St.L64[k]) / St.L64[k]); }); // a strip pulls but never pushes (Tony at build 117)
    for (let e = 0; e < 4; e++) {
      out[e] = NaN; out[4 + e] = NaN; out[8 + e] = NaN; out[12 + e] = NaN;
      const k = ed(e), b = O.brk[k];
      if (!a[e] || (b & 3) === 3) continue;
      const P = 0.5 * (a[e ^ 1] * sg[0] + a[3 - e] * sg[1]), i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; // tie A's half with edge e ^ 1, tie B's half with edge 3 - e
      let el = 0; for (let t = 0; t < 3; t++) { pr[t] = x[j * 3 + t] - x[i * 3 + t]; el += pr[t] * pr[t]; } el = Math.sqrt(el); for (let t = 0; t < 3; t++) pr[t] /= el;
      for (let t = 0; t < 3; t++) pv[t] = 0.5 * (x[c(e + 3) * 3 + t] - x[c(e) * 3 + t] + x[c(e + 2) * 3 + t] - x[c(e + 1) * 3 + t]);
      let d = pv[0] * pr[0] + pv[1] * pr[1] + pv[2] * pr[2]; for (let t = 0; t < 3; t++) pv[t] -= d * pr[t];
      let vl = Math.hypot(pv[0], pv[1], pv[2]); for (let t = 0; t < 3; t++) pv[t] /= vl; // the paper's way from the edge
      pu[0] = 0; pu[1] = 0; pu[2] = 0;
      const so = s * 16 + e * 4; for (let end = 0; end < 2; end++) if (!(b & (1 << end))) { EN.rot(q, (end === 0 ? i : j) * 4, St.su[so], St.su[so + 1], St.su[so + 2], bv, 0); for (let t = 0; t < 3; t++) pu[t] += bv[t]; }
      d = pu[0] * pr[0] + pu[1] * pr[1] + pu[2] * pr[2]; for (let t = 0; t < 3; t++) pu[t] -= d * pr[t];
      vl = Math.hypot(pu[0], pu[1], pu[2]); for (let t = 0; t < 3; t++) pu[t] /= vl; // the glued face's way from the edge
      const cs = pv[0] * pu[0] + pv[1] * pu[1] + pv[2] * pu[2], sd = St.su[so + 3], lift = sd * (pv[0] * (pr[1] * pu[2] - pr[2] * pu[1]) + pv[1] * (pr[2] * pu[0] - pr[0] * pu[2]) + pv[2] * (pr[0] * pu[1] - pr[1] * pu[0])); // the face's outside: its side times r x u
      const sh = FBF.frame.seam(St.die[St.nS + 2 * s + (e >> 1)], e & 1, O.cnt[St.nS + s]); out[e] = (P > 0 && lift > 0 ? P * (1 - cs) : 0) - FBF.frame.peel * sh * sh; out[4 + e] = P; out[8 + e] = cs; out[12 + e] = lift; // build 182: each seam's own dice
    }
    // Build 148, the band: a square that holds by two edges that face each other, and by no other. Its tension field holds nothing (no strip of a tie runs between edges that face each other),
    // but the paper still joins its two sticks. When they move apart, the paper pulls along itself, and at no angle Kendall's peel keeps only its elastic part: P^2 / (2 E t) = the peel
    // energy. P is the pull of the paper's most stretched line between the two edges: a diagonal (a tie's own strip, 2 k (l - L) / L) or a side from corner to corner, and E t = 2 k as in
    // the ties' strips. The weaker of the two glue lines lets go, by the glue's seeded scatter (FBF.frame.share on the square's own ends: edge e is end e & 1 of its tie e >> 1), and the
    // peel energy goes with the square of the glue's strength. out[16]: the band's pull (N/m), out[17]: its weaker edge; both NaN on a square that is no band
    out[16] = NaN; out[17] = NaN;
    const band = a[0] && a[2] && !a[1] && !a[3] ? 0 : a[1] && a[3] && !a[0] && !a[2] ? 1 : -1;
    if (band >= 0) {
      const kT = St.k64[St.nS + 2 * s]; let P = Math.max(sg[0], sg[1]);
      for (const f of [band + 1, band + 3]) { const k = ed(f); if (k === 0xFFFFFFFF) continue; const i = c(f), j = c(f + 1), L = St.L64[k]; P = Math.max(P, 2 * kT * (Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]) - L) / L); }
      const e1 = band + 2, s0 = FBF.frame.seam(St.die[St.nS + 2 * s + (band >> 1)], band & 1, O.cnt[St.nS + s]), s1 = FBF.frame.seam(St.die[St.nS + 2 * s + (e1 >> 1)], e1 & 1, O.cnt[St.nS + s]), weak = s0 <= s1 ? band : e1, sw = Math.min(s0, s1); // build 182: the seams' dice
      out[16] = P; out[17] = weak; out[weak] = P * P / (4 * kT) - FBF.frame.peel * sw * sw;
    }
    return out;
  }
  function shapeOf(O, s, ahead, edge) { // build 221 (Tony, 2026-12-24, 09:57: "when a square deforms, at least two sides of the paper must have come loose. Paper is a lot of our strength."): the sides of square s whose paper lets go at the slot's end because the
    // square lost its shape, as bits (particle/frame.wgsl's shape). The shape is six lengths: the four sides, from joint to joint, and the two diagonals (the paper's ties). bb is the bend at which a stick's glue breaks.
    // Paper takes no corner that is off its angle by more than 2 bb, as far as the glue of the corner's two sticks can bend: past it, by the seams' dice, the weaker of the corner's two seams lets go. The angle follows from the corner's two sides and the diagonal that it faces, by its cosine.
    // A side off its length by the share bb of it lets its own seam go: its stick came off a joint. A strip's free side has no stick: when it is off its length, the strip's two spars are twisted against each other, and the weaker of their seams goes.
    // When all of that leaves one loose side alone, the weaker of that side's two neighbors goes too. ahead: 1 for the seams' dice of the square's next build, all of them taken as glued (the paper's flag: would new paper let go now?). edge (the accept test's): how far each length may still move (m) before its test turns, with its two joints
    const St = O.St, C = FBF.PHYS.build, bb = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width), x = O.x, m = O.brk[St.nS + s], ct = O.cnt[St.nS + s] + (ahead ? 1 : 0), o = s * 8, k0 = St.nS + 2 * s; let held = 0, go = 0;
    const dist = (i, j) => Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]), J = (e) => St.sq[o + (e & 3)]; for (let w = 0; w < 2; w++) { SL[4 + w] = St.L64[k0 + w]; SN[4 + w] = dist(J(w), J(w + 2)); }
    for (let e = 0; e < 4; e++) { const k = St.sq[o + 4 + e]; SN[e] = dist(J(e), J(e + 1)); if (k === 0xFFFFFFFF) { SL[e] = freeSide(SL[0], SL[1], SL[2], SL[4], SL[5]); continue; } SL[e] = St.L64[k]; sd[e] = FBF.frame.seam(St.die[k0 + (e >> 1)], e & 1, ct); if (ahead || (((m >> e) & 1) === 0 && (O.brk[k] & 36) === 0)) held |= 1 << e; }
    for (let e = 0; e < 4; e++) { const own = (held >> e) & 1, free = St.sq[o + 4 + e] === 0xFFFFFFFF; if (!own && !(free && (held & 5) === 5)) continue; const lim = bb * (free ? Math.min(sd[0], sd[2]) : sd[e]), f = Math.abs(SN[e] - SL[e]) / SL[e] - lim; if (edge) edge.push([f * SL[e], J(e), J(e + 1)]); if (f >= 0) go |= free ? (sd[0] <= sd[2] ? 1 : 4) : 1 << e; }
    for (let c = 0; c < 4; c++) { const p = (c + 3) & 3, on = held & ~go; if (!((on >> c) & 1) || !((on >> p) & 1)) continue; // the corner c lies between the sides p and c, and it faces the diagonal between its two neighbors
      const w = 5 - (c & 1), a = SL[c], b = SL[p], u = (a * a + b * b - SL[w] * SL[w]) / (2 * a * b), v = (SN[c] * SN[c] + SN[p] * SN[p] - SN[w] * SN[w]) / (2 * SN[c] * SN[p]), sn = Math.sqrt(Math.max(0, 1 - u * u)), f = Math.abs(v - u) - 2 * bb * Math.min(sd[c], sd[p]) * sn;
      if (edge) edge.push([f * Math.min(a, b) / 4, J(c + 1), J(p)], [f * Math.min(a, b) / 4, J(c), J(c)]); if (f >= 0) go |= 1 << (sd[c] <= sd[p] ? c : p); }
    if (go) { const loose = 15 & ~(held & ~go); if ((loose & (loose - 1)) === 0) { const e = loose === 1 ? 0 : loose === 2 ? 1 : loose === 4 ? 2 : 3, a = (e + 1) & 3, b = (e + 3) & 3; go |= 1 << (sd[a] <= sd[b] ? a : b); } }
    return go;
  }
  const SL = new Float64Array(6), SN = new Float64Array(6); // a square's six lengths at rest and now: its four sides, then its two diagonals
  function freeSide(a, r, b, A, B) { // the length at rest of a strip's free side, from its spars a and b, its root r and its two diagonals A (from a's tip) and B (from b's tip): a flat strip, with its root along x
    const x0 = (a * a + r * r - A * A) / (2 * r), x3 = r - (b * b + r * r - B * B) / (2 * r), y0 = Math.sqrt(Math.max(0, a * a - x0 * x0)), y3 = Math.sqrt(Math.max(0, b * b - (r - x3) * (r - x3))); return Math.hypot(x3 - x0, y3 - y0);
  }
  function acrossOf(O, s) { // build 221: the pull on the stick across square s less its glue's grip (N), past when 0 or more, and NaN with no stick there that holds. Its two ties hold as it does (proc/energy.js), so the pull of the one that is longer than its rest
    // is the stick's pull or its push. The weaker of its two glued ends lets go, by the dice of its ends as any stick's (particle/frame.wgsl's peel)
    const St = O.St, m = O.brk[St.nS + s], C = FBF.PHYS.build, x = O.x, k0 = St.nS + 2 * s, k = k0 + (m & EN.OTHER ? 1 : 0); if (m < EN.ACROSS || (m & EN.SPLIT)) return NaN; let P = 0;
    for (let w = 0; w < 2; w++) { const q = k0 + w, i = St.lnk[q * 4], j = St.lnk[q * 4 + 1]; P = Math.max(P, St.k64[q] * St.across[2 * s + w] * (Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]) - St.L64[q])); }
    return P - C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain) * Math.min(FBF.frame.share(St.die[k], 0, O.cnt[St.nS + s]), FBF.frame.share(St.die[k], 1, O.cnt[St.nS + s]));
  }
  const bt = new Float64Array(8), pt = new Float64Array(18), sd = new Float64Array(4);
  function squareOf(O, s) { // the mark of square s at the slot's end (particle/frame.wgsl's peel): its seams that peel (peelOf), those that let go because the square lost its shape (shapeOf), or the stick across it that lets go (acrossOf)
    let m = O.brk[O.St.nS + s]; if (EN.loose(O.St, O.brk, s)) return m; if ((m & 15) === 15) return acrossOf(O, s) >= 0 ? m | EN.SPLIT : m; // (loose, build 239: a square at a stick that is free holds nothing, so nothing pulls on its glue)
    peelOf(O, s, pt); for (let e = 0; e < 4; e++) if (pt[e] >= 0) m |= (pt[17] === e ? 17 : 1) << e; // build 148: a band's weaker line takes bit 4 + e too, so the counts leave it out (pieceCounts)
    { const b = bitten(O, O.St.nS + s); if (b) m |= biteEdges(O, s, b[0], b[1]); } // build 237: a beak on it
    for (let e = 0; e < 4; e++) if (O.St.sq[s * 8 + 4 + e] !== 0xFFFFFFFF && (O.thru[O.St.sq[s * 8 + e]] || O.thru[O.St.sq[s * 8 + ((e + 1) & 3)]])) m |= 1 << e; // build 230: a joint with no glued end left holds no paper, so the two edges that meet there let go
    return m | shapeOf(O, s, 0);
  }
  function breaks(O) { // the breaks at the slot's end (brkOf, peelOf): a glued end past its break bend breaks, a stick snaps when its contact between its joints pushes it past the wood's strength or (build 186) its push along its length passes 60 N (bit 2: it holds nothing), and a paper edge peels. It returns the count of new breaks
    const St = O.St; let nb = 0; glueJ(O); // build 230: what each joint's glue holds, by the marks at the slot's start
    for (let s = 0; s < St.nQ; s++) { const m = squareOf(O, s); if (m !== O.brk[St.nS + s]) { nb++; O.brk[St.nS + s] = m; } } // the squares first: their tests read the sticks' breaks at the slot's start
    for (let k = 0; k < St.nS; k++) {
      let m = O.brk[k];
      if (m & (EN.FREE | 64)) continue; // build 239: a stick that is free holds nothing, so nothing of it breaks. Build 259: nor of one that is not built
      if (webbed(O, m)) { // build 231: a stick with a web along it. Past its reach the web tears. Its glue still lets go at an end that bends too far, but it does not snap by a push that the web gives, and its tack is the web's
        const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], W = FBF.PHYS.spider.web; if (Math.hypot(O.x[j * 3] - O.x[i * 3], O.x[j * 3 + 1] - O.x[i * 3 + 1], O.x[j * 3 + 2] - O.x[i * 3 + 2]) - St.L64[k] >= 1.2 * W.reach) { O.brk[k] = (m & ~EN.WEB) | 32; nb++; continue; }
        if (!(m & 36)) { brkOf(O, k, bt); for (let end = 0; end < 2; end++) if (bt[end] >= 0) m |= 1 << end; if (m !== O.brk[k]) { nb++; torn(O, k, m); O.brk[k] = m; } } continue; }
      if (m & 36) continue; // a snapped or severed stick breaks no more
      const nc = (m & 1) + ((m >> 1) & 1);
      if (nc) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], l = Math.hypot(O.x[j * 3] - O.x[i * 3], O.x[j * 3 + 1] - O.x[i * 3 + 1], O.x[j * 3 + 2] - O.x[i * 3 + 2]); if (l - St.L64[k] >= nc * FBF.PHYS.build.glue.fade) { O.brk[k] = m | 32; nb++; continue; } } // the tack fades to nothing at the fade's stretch on each cracked end, and the link severs (bit 5, build 128)
      brkOf(O, k, bt);
      const w = St.wire[k]; // build 212: a wire of the gear is glued along the frame's sticks, so its ends hold. A push of 60 N along it still folds it
      for (let end = 0; end < 2; end++) if (bt[end] >= 0 && !w) m |= 1 << end;
      if (!w && (m & 3) !== 3) { const b = bitten(O, k); if (b) m |= biteOf(O, k, m, m & 1 ? NaN : -bt[0], m & 2 ? NaN : -bt[1], b[0], b[1]); } // build 237: a beak on it
      if (!(m & 3) && bt[5] >= 0 && !w) m |= bt[6] === 0 ? 1 | 8 : 2 | 16; // the pull, while both ends are still glued: bit 3 (or 4) marks an end that let go in pull, for the counts
      if (bt[2] >= 0 || bt[7] >= 0) m |= 4; // a snap: its contact bends it past the wood's strength, or (build 186) its push along its length passes 60 N
      if (m !== O.brk[k]) { nb++; torn(O, k, m); O.brk[k] = m; }
    }
    return nb;
  }
  function torn(O, k, m) { const o = k * FBF.frame.loss.arms.length * 7; for (let end = 0; end < 2; end++) if (((m & ~O.brk[k]) >> end) & 1) for (let a = 0; a < 3; a++) O.gs[o + end * 3 + a] = 0; } // build 234: an end that cracks now drags from the design's own angle, so its glue goes on with the moment at which it broke (flow; particle/frame.wgsl's marks)
  function over(O, dt, air, wind) { // build 190 (Tony, 2026-12-16, 21:25 to 21:41; particle/frame.wgsl's over): overspeed. While the air acts, a glued paper seam of the plane lets go when its square's
    // airspeed (the mean velocity of its four corners, less the wind) passes PHYS.build.overspeed.speed times the seam's dice, one seam at a time: the charge fills with the slots' game time
    // in whole microseconds up to 1 / cap s, and when it is full the seam most past its limit lets go (the lowest seam on a tie) and the charge empties. A square flies away when its last
    // seam lets go (paper). Build 191 (Tony's A of 2026-12-17, 21:55, a whole strip like a whole square): the air's pull on a square is shared by the seams that still hold it, so each
    // seam's limit is times the square root of its square's held seams over its seams when whole (4, or 3 on a flap's strip). Returns the seam (4 s + e) that let go, or -1.
    // Build 192 (Tony's answer of 2026-12-17, 22:08: the spider skips paper that would peel again): each square that is not whole, with its four corners on the plane, gets the paper's
    // flag (O.poff; particle/frame.wgsl's poffAt) when one of its seams, patched now with the dice of its next build and whole (no zip), would stand past its limit. The flags come from
    // the marks before this slot's seam lets go. O.poffN: their count (the summary's word 35). With the air off no overspeed flags any.
    // Build 221: the flag's bit 1 (2) stands for a square that is out of its shape: new paper on it would let go at once (shapeOf), with the air on or off. Its bit 2 (4): a bare square whose corner stood off its shape by the part PHYS.build.across of what paper takes needs a stick across. It stays until something is on the square
    const St = O.St, nS = St.nS, G2 = FBF.PHYS.build, C = G2.overspeed, v = O.v, lab = O.pc.lab, main = O.pc.main, gone = O.gone, W = wind || [0, 0, 0], NONE = FBF.frame.NONE, cap = Math.round(1e6 / C.cap);
    const here = (j) => !gone[j] && lab[j] === main;
    const us = Math.fround(Math.fround(dt) * 1e6), ur = Math.round(us); if (air) O.over = Math.min(cap, O.over + (us % 1 === 0.5 && ur % 2 !== 0 ? ur - 1 : ur)); // as frame.wgsl's u32(round(dt * 1e6)) in f32: a product of two f32 values, rounded half to even
    const go = !!air && O.over >= cap; let best = -1, br = 0, nf = 0;
    for (let s = 0; s < St.nQ; s++) {
      const m = O.brk[nS + s], c0 = St.sq[s * 8], c1 = St.sq[s * 8 + 1], c2 = St.sq[s * 8 + 2], c3 = St.sq[s * 8 + 3];
      const was = O.poff[s] & 4; O.poff[s] = 0;
      if (!(here(c0) && here(c1) && here(c2) && here(c3)) || (m === 0 && !go)) continue; // the plane's paper only: debris keeps its paper until it leaves
      let sp = 0; for (let d = 0; d < 3; d++) { const u = 0.25 * (v[c0 * 3 + d] + v[c1 * 3 + d] + v[c2 * 3 + d] + v[c3 * 3 + d]) - W[d]; sp += u * u; } sp = Math.sqrt(sp); const lim = C.speed * FBF.loot.windOf(O.cnt[nS + s]); // (build 341: more for feathers)
      if (m !== 0) { let f = shapeOf(O, s, 1) || O.thru[c0] || O.thru[c1] || O.thru[c2] || O.thru[c3] ? 2 : 0; /* build 230: a joint with no glued end left (glueJ) holds no new paper either */ if (air) for (let e = 0; e < 4; e++) if (St.sq[s * 8 + 4 + e] !== NONE && sp / (lim * FBF.frame.seam(St.die[nS + 2 * s + (e >> 1)], e & 1, O.cnt[nS + s] + 1)) >= 1) f |= 1; if (m === 255) { let d = 0; for (let w = 0; w < 2; w++) { const k = nS + 2 * s + w, i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], x = O.x; d = Math.max(d, Math.abs(Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]) - St.L64[k]) / St.L64[k]); } f |= d >= 2 * G2.glue.strength * G2.glue.t / (G2.glue.E * G2.stick.width) * G2.across ? 4 : was; } O.poff[s] = f; if (f) nf++; } // build 192: the paper's flag
      if (!go || (m & 15) === 15) continue;
      let gw = 0, g = 0; for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k === NONE) continue; gw++; if (!((m >> e) & 1) && !(O.brk[k] & 36)) g++; } // its seams when whole, and those that hold now
      const zip = Math.fround(Math.sqrt(Math.fround(g / gw))); // as frame.wgsl's sqrt(f32(g) / f32(gw)) in f32
      for (let e = 0; e < 4; e++) {
        const k = St.sq[s * 8 + 4 + e]; if (k === NONE || ((m >> e) & 1) || (O.brk[k] & 36)) continue; // a seam that holds: its edge glued, and its stick neither snapped nor severed (glued)
        const r = sp / (lim * zip * FBF.frame.seam(St.die[nS + 2 * s + (e >> 1)], e & 1, O.cnt[nS + s]));
        if (r >= 1 && r > br) { br = r; best = 4 * s + e; }
      }
    }
    O.poffN = nf;
    if (best < 0) return -1;
    O.brk[nS + (best >> 2)] |= 1 << (best & 3); O.over = 0;
    return best;
  }
  // ---- the raven's stones (build 243; spec 12.10; particle/frame.wgsl's rockS is the same in f32) ----
  // A stone is a ball with its own mass that falls through the slot, at the slot's end. It meets the sticks and the paper of the frame on the way that both go in the slot, the first of them first, at most RKH of them. Each part holds with its own strength F over one stick's width a: a stick with the pull that
  // breaks its glue or its wood under the stone (rockStick), a paper square with its glue's peel along its glued edges. So it takes the work F a to break. A stone that brings more breaks it and flies on, slower by that work. A stone that brings less stops there, and pushes with at most F. The push goes into the part's joints as a kick does,
  // so the rest of the plane takes it through its own glue in the next slots, and more may break there by the step's own rules. The stone knows no bird: the input names its place, speed, mass and size, and the log holds it
  // Build 248 (spec 12.11): a falcon's fists go the same way: a ball as wide as its fists with the falcon's own mass behind it. The bird carries it, so no gravity pulls on it, and it ends after the slots that the input gives it
  const RKN = 3, RKW = 13, RKH = 96, RKF = 0.4; // the stones at once, a stone's numbers (its place, mass, speed, radius, 0 none 1 it falls 2 it lies on the ground, its hits, the last part that it hit plus 1, the push of its hits together in N s, the slots that a fist has left or 0 for a stone), its hits in a slot, its friction on wood and paper (Claude's number)
  const RP = { t: 0, n: new Float64Array(3), j: [0, 0, 0, 0], w: [0, 0, 0, 0], N: 0 };
  function rockMeet(O, id, a, t0, dt, r, p, v, out) { // where in the slot (a share, from t0 on) the stone at p (from its place a0 at the slot's start) with the speed v meets the part id: into out, or false. Every place counts from the stone's place at the slot's start, a
    const St = O.St, S0 = (j, c) => O.xm[j * 3 + c] - a[c], S1 = (j, c) => O.x[j * 3 + c] - a[c], at = (j, c, t) => S0(j, c) + t * (S1(j, c) - S0(j, c)), q = [0, 0, 0]; for (let c = 0; c < 3; c++) q[c] = p[c] + (1 - t0) * dt * v[c]; // q: its place at the slot's end
    if (id < St.nS) {
      const m = O.brk[id]; if ((m & (EN.FREE | 100)) || (m & 3) === 3) return false; const i = St.lnk[id * 4], j = St.lnk[id * 4 + 1], R = r + 0.5 * FBF.PHYS.build.stick.width, A = [0, 0, 0], B = [0, 0, 0], Q = [0, 0, 0]; let far = 0;
      for (let c = 0; c < 3; c++) { A[c] = at(i, c, t0); B[c] = at(j, c, t0); Q[c] = q[c] - 0.5 * (1 - t0) * (S1(i, c) - S0(i, c) + S1(j, c) - S0(j, c)); far += (0.5 * (A[c] + B[c]) - p[c]) ** 2; } if (far > (RKR + r) ** 2) return false; // Q: its place at the slot's end as the stick sees it
      const g = segSeg(p[0], p[1], p[2], Q[0], Q[1], Q[2], A[0], A[1], A[2], B[0], B[1], B[2]), s = g[0], d = g[2]; if (d >= R) return false; const W = [Q[0] - p[0], Q[1] - p[1], Q[2] - p[2]], L = Math.hypot(W[0], W[1], W[2]), u = Math.max(0, s - Math.sqrt(R * R - d * d) / Math.max(L, 1e-12));
      let e = 0, f = 0; const P = [0, 0, 0]; for (let c = 0; c < 3; c++) { P[c] = p[c] + u * W[c]; e += (B[c] - A[c]) * (P[c] - A[c]); f += (B[c] - A[c]) ** 2; } const x = Math.min(1, Math.max(0, e / f)); let l = 0, w = 0; for (let c = 0; c < 3; c++) { out.n[c] = P[c] - A[c] - x * (B[c] - A[c]); l += out.n[c] ** 2; } l = Math.sqrt(l); if (!(l > 1e-9)) return false;
      for (let c = 0; c < 3; c++) { out.n[c] /= l; w += W[c] * out.n[c]; } if (w >= 0) return false; out.t = t0 + (1 - t0) * u; out.N = 2; out.j[0] = i; out.j[1] = j; out.w[0] = 1 - x; out.w[1] = x; return true;
    }
    const s = id - St.nS, m = O.brk[id]; if (m >= 256 || (m & 255) === 255 || paperKind(St, O.brk, s) !== 0) return false; const c4 = [0, 1, 2, 3].map((e) => St.sq[s * 8 + e]); let far = 0; for (let c = 0; c < 3; c++) far += (0.25 * (at(c4[0], c, t0) + at(c4[1], c, t0) + at(c4[2], c, t0) + at(c4[3], c, t0)) - p[c]) ** 2; if (far > (RKR + r) ** 2) return false;
    const plane = (t, z) => { const o = c4.map((j) => [at(j, 0, t), at(j, 1, t), at(j, 2, t)]), a = vsub(o[2], o[0]), b = vsub(o[3], o[1]), n = vcross(a, b), l = Math.hypot(n[0], n[1], n[2]), h = [0, 1, 2].map((c) => z[c] - 0.25 * (o[0][c] + o[1][c] + o[2][c] + o[3][c])); return { o: o, n: n.map((x) => x / l), h: vdot(n, h) / l }; };
    const F0 = plane(t0, p), F1 = plane(1, q), sd = F0.h >= 0 ? 1 : -1, h0 = sd * F0.h, h1 = sd * F1.h; if (h1 >= r || h0 <= h1) return false; const u = Math.min(1, Math.max(0, (h0 - r) / (h0 - h1))), t = t0 + (1 - t0) * u, z = [0, 1, 2].map((c) => p[c] + u * (q[c] - p[c])), F = plane(t, z);
    for (const [x, y, w] of [[0, 1, 2], [0, 2, 3]]) { // which of the square's two halves the stone's middle stands over
      const a = F.o[x], e1 = vsub(F.o[y], a), e2 = vsub(F.o[w], a), d = vsub(z, a), n = vcross(e1, e2), l = vdot(n, n), b = vdot(vcross(d, e2), n) / l, g = vdot(vcross(e1, d), n) / l; if (b < 0 || g < 0 || b + g > 1) continue;
      out.t = t; for (let c = 0; c < 3; c++) out.n[c] = sd * F.n[c]; out.N = 4; for (let e = 0; e < 4; e++) { out.j[e] = c4[e]; out.w[e] = 0; } out.w[x] = 1 - b - g; out.w[y] = b; out.w[w] = g; return true; }
    let be = -1, bx = 0, bd = r * r; for (let e = 0; e < 4; e++) { const a = F.o[e], b = F.o[(e + 1) & 3], g = vsub(b, a), d = vsub(z, a), x = Math.min(1, Math.max(0, vdot(g, d) / vdot(g, g))), k = [0, 1, 2].map((c) => d[c] - x * g[c]), y = vdot(k, F.n), l = vdot(k, k) - y * y; if (l < bd) { bd = l; be = e; bx = x; } } // build 245: the middle passes beside the square, but the stone is wide enough: it meets the nearest place of the square's rim
    if (be < 0) return false; const hr = Math.sqrt(r * r - bd); if (h1 >= hr) return false; const u2 = Math.min(1, Math.max(0, (h0 - hr) / (h0 - h1))), t2 = t0 + (1 - t0) * u2, f = (be + 1) & 3; let l = 0; for (let c = 0; c < 3; c++) { out.n[c] = p[c] + u2 * (q[c] - p[c]) - (1 - bx) * at(c4[be], c, t2) - bx * at(c4[f], c, t2); l += out.n[c] ** 2; } l = Math.sqrt(l); if (!(l > 1e-9)) return false; for (let c = 0; c < 3; c++) out.n[c] /= l;
    out.t = t2; out.N = 4; for (let e = 0; e < 4; e++) { out.j[e] = c4[e]; out.w[e] = 0; } out.w[be] = 1 - bx; out.w[f] = bx; return true;
  }
  const RKR = 0.26; // m: a part whose middle stands further from the stone's outside than this meets it in no slot: the longest stick is 0.19 m, and a stone and a part come 0.15 m nearer in a slot at most
  const WIREF = 3; // N: a gear leg's steel wire of 0.6 mm bends for good at about this push in its middle (Claude's number: 4 M / L, with M its plastic moment)
  function rockStick(O, k, x) { // the pull (N) at which stick k gives at the share x of its length, the mark that it gets, and how stiff it stands there (N/m): the glue at its ends or the wood under the stone, whichever gives first (biteOf's beam, from rest, with the glue as stiff as a fast blow finds it). A wire of the gear bends and does not break
    const St = O.St, C = FBF.PHYS.build; const m = O.brk[k], L = St.L64[k], G = C.glue, a = C.stick.width, t = Math.min(0.9, Math.max(0.1, x)), S = St.k64[k] * a * a / (4 * L * L * t * t * (1 - t) * (1 - t)); if (St.wire[k]) return [WIREF, 0, S]; const kg = St.kg * (1 + FBF.frame.loss.arms.length * FBF.frame.loss.up), bb = G.whole * 2 * G.strength * G.t / (G.E * a), mw = C.rupture * a * a * a / 6, li = bb * FBF.frame.share(St.die[k], 0, O.cnt[k]), lj = bb * FBF.frame.share(St.die[k], 1, O.cnt[k]);
    if (m & 1) return [lj * kg / ((1 - t) * L), 3, S]; if (m & 2) return [li * kg / (t * L), 3, S]; // (t: at a joint its other sticks give as the stick does a tenth of its length away)
    const c = 2 / (St.k64[k] * a * a), y = c * L * t * (1 - t), p = 1 + 2 * c * kg, q = c * kg, d = p * p - q * q, ui = y * (p * (2 - t) - q * (1 + t)) / d, uj = y * (p * (1 + t) - q * (2 - t)) / d, w = L * t * (1 - t) - kg * ((1 - t) * ui + t * uj), fg = Math.min(li / ui, lj / uj), fw = mw / w; return fw < fg ? [fw, 4, S] : [fg, 3, S];
  }
  function rockPaper(O, s) { let F = 0; const St = O.St, g = paperGlue(St, O.brk, s); for (let e = 0; e < 4; e++) if ((g >> e) & 1) { const sh = FBF.frame.seam(St.die[St.nS + 2 * s + (e >> 1)], e & 1, O.cnt[St.nS + s]); F += FBF.frame.peel * sh * sh * St.L64[St.sq[s * 8 + 4 + e]]; } return F; } // the pull (N) at which the paper of square s comes off along all of its glued edges
  function rocks(O, inp, acc, dt) { // one slot of the stones. inp: the step's words 116 to 127 (the stone that starts in this step plus 1, 1 while one is in play, its mass and radius, its place, its slots if it is a fist, its speed, 0), or null. It returns the hits of the slot, each [stone, part, its closing speed, the push in N s, 1 when the part broke, how near it was to the other way (a share)]
    const R = O.rk, St = O.St, hits = [], grav = acc, place = (id) => (id < St.nS ? 0 : St.nS) + St.num[id]; /* build 253: a part's place in the design's own order (frame.wgsl's placeOf) */ if (inp && inp[0] > 0.5) { const o = (Math.round(inp[0]) - 1) * RKW; for (let c = 0; c < 3; c++) { R[o + c] = inp[4 + c]; R[o + 4 + c] = inp[8 + c]; } R[o + 3] = inp[2]; R[o + 7] = inp[3]; R[o + 8] = 1; R[o + 9] = 0; R[o + 10] = 0; R[o + 11] = 0; R[o + 12] = inp[7]; }
    for (let i = 0; i < RKN; i++) {
      const o = i * RKW; if (R[o + 8] !== 1) continue; const fist = R[o + 12] > 0.5; acc = fist ? [0, 0, 0] : grav; const a = [R[o], R[o + 1], R[o + 2]], v = [R[o + 4], R[o + 5], R[o + 6]], ms = R[o + 3], r = R[o + 7], p = [0, 0, 0], did = []; let t0 = 0, T = null, h9 = 0; // h9: the parts that it broke in this slot
      for (let h = 0; h < RKH; h++) {
        const vm = v.map((x, c) => x + 0.5 * (1 - t0) * dt * acc[c]); let best = -1, bt = 1e9; for (let id = 0; id < St.nS + St.nQ; id++) { if (did.includes(id) || !rockMeet(O, id, a, t0, dt, r, p, vm, RP)) continue; const c4 = Math.floor(2048 * RP.t + 0.5); if (c4 < bt || (c4 === bt && place(id) < place(best))) { bt = c4; best = id; } } if (best < 0) break; // bt: the time in 2048ths of the slot, so parts that meet at one joint come in their own order, and no rounding picks
        rockMeet(O, best, a, t0, dt, r, p, vm, RP); did.push(best); const s = (RP.t - t0) * dt; for (let c = 0; c < 3; c++) { p[c] += s * vm[c]; v[c] += s * acc[c]; } t0 = RP.t;
        const n = RP.n, u = [0, 0, 0]; let K = 0, x = 0; for (let e = 0; e < RP.N; e++) { const j = RP.j[e]; for (let c = 0; c < 3; c++) { u[c] -= RP.w[e] * O.v[j * 3 + c]; x += RP.w[e] * RP.w[e] / (3 * O.m[j]); } } for (let c = 0; c < 3; c++) u[c] += v[c]; const un = -vdot(u, n); if (un <= 0) continue; // u: the stone's speed as the part sees it, un: how fast it comes in
        if (O.pc.lab[RP.j[0]] === O.pc.main) { if (!T) T = rockBody(O, a); const rn = vcross(vsub(p, T.c), n), I = T.I, w = [0, 1, 2].map((c) => I[c * 3] * rn[0] + I[c * 3 + 1] * rn[1] + I[c * 3 + 2] * rn[2]); K = 1 / T.M + vdot(rn, w); } else K = x; // the plane behind the part takes the push as one body (its mass and its turn), a lost piece as the part's own joints
        const mu = 1 / (1 / ms + K), stick = best < St.nS, [F0, mk, S] = stick ? rockStick(O, best, RP.w[1]) : [rockPaper(O, best - St.nS), 15, 0], wd = FBF.PHYS.build.stick.width, ua = Math.hypot(u[0], u[1], u[2]), cs = un / ua, R1 = r + 0.5 * wd, D = stick ? R1 * (1 - Math.sqrt(Math.max(0, 1 - cs * cs))) : 1, tc = stick ? Math.min(dt, 2 * R1 * cs / ua) : dt, bends = stick && S * D < F0, F = bends ? S * D * 2 / 3 : F0; // D: how far a stick has to go aside for the stone to pass it, tc: how long the two touch. A stone that only grazes a stick bends it aside
        const W = F * Math.min(wd, D), brk = !bends && mk !== 0 && 0.5 * mu * un * un > W, J = brk ? mu * (un - Math.sqrt(un * un - 2 * W / mu)) : Math.min(mu * un, F * tc);
        if (brk) { h9++; const m0 = O.brk[best]; if (stick) torn(O, best, m0 | mk); O.brk[best] = m0 | mk; } const ut = [0, 1, 2].map((c) => u[c] + un * n[c]), ul = Math.hypot(ut[0], ut[1], ut[2]), Jt = ul > 1e-9 ? Math.min(RKF * J, mu * ul) / ul : 0; // ut: how it slides along the part
        for (let c = 0; c < 3; c++) { const q = J * n[c] - Jt * ut[c]; v[c] += q / ms; for (let e = 0; e < RP.N; e++) { const j = RP.j[e], g = RP.w[e] * q / O.m[j]; O.v[j * 3 + c] -= g; O.vm[j * 3 + c] -= g; } } // as a kick's: the speed now, and in BDF2's history
        R[o + 9]++; R[o + 10] = best + 1; R[o + 11] += J; hits.push([i, best, un, J, brk ? 1 : 0, Math.min(stick ? Math.abs(S * D / F0 - 1) : 1, bends || mk === 0 ? 1 : Math.abs(0.5 * mu * un * un / W - 1))]);
      }
      const s = (1 - t0) * dt, e = [0, 1, 2].map((c) => p[c] + s * (v[c] + 0.5 * s * acc[c])), dp = r - 2 * FBF.PHYS.build.stick.width, sum = [0, 0, 0]; for (let c = 0; c < 3; c++) v[c] += s * acc[c];
      if (h9 > 0) for (let j = 0; j < O.n; j++) { if (O.gone[j]) continue; const n = [0, 1, 2].map((c) => e[c] - (O.x[j * 3 + c] - a[c])), l = Math.hypot(n[0], n[1], n[2]); if (l >= dp || l < 1e-6) continue; let un = 0; for (let c = 0; c < 3; c++) { n[c] /= l; un -= n[c] * (v[c] - O.v[j * 3 + c]); } if (un <= 0) continue; const J = un / (1 / ms + 1 / O.m[j]); for (let c = 0; c < 3; c++) { sum[c] += J * n[c]; O.v[j * 3 + c] -= J * n[c] / O.m[j]; O.vm[j * 3 + c] -= J * n[c] / O.m[j]; } } // build 245: what broke off and lies in the stone's way goes with it: each joint that the stone has inside takes its speed, by its own mass
      for (let c = 0; c < 3; c++) { R[o + c] = a[c] + e[c]; R[o + 4 + c] = v[c] + sum[c] / ms; } if (fist && --R[o + 12] < 0.5) { R[o + 12] = 0; R[o + 8] = 2; } // (a fist that is done keeps its speed, for the bird)
      if (O.W) { const z = FBF.world.stepZ(O.W, R[o], R[o + 1]) + r; if (R[o + 2] <= z) { R[o + 2] = z; R[o + 4] = 0; R[o + 5] = 0; R[o + 6] = 0; R[o + 8] = 2; } } // on the ground it lies still
    }
    return hits;
  }
  function rockBody(O, a) { // the plane as one body at the slot's end: its mass, its middle from the place a, and the inverse of its inertia about it
    let M = 0; const c = [0, 0, 0], S = new Float64Array(9), lab = O.pc.lab, main = O.pc.main; for (let j = 0; j < O.n; j++) { if (lab[j] !== main || O.gone[j]) continue; const m = O.m[j], q = [O.x[j * 3] - a[0], O.x[j * 3 + 1] - a[1], O.x[j * 3 + 2] - a[2]]; M += m; for (let x = 0; x < 3; x++) { c[x] += m * q[x]; for (let y = 0; y < 3; y++) S[x * 3 + y] += m * q[x] * q[y]; } }
    for (let x = 0; x < 3; x++) c[x] /= M; const tr = S[0] + S[4] + S[8] - M * vdot(c, c), I = new Float64Array(9); for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) I[x * 3 + y] = (x === y ? tr : 0) - (S[x * 3 + y] - M * c[x] * c[y]);
    const c0 = vcross([I[3], I[4], I[5]], [I[6], I[7], I[8]]), c1 = vcross([I[6], I[7], I[8]], [I[0], I[1], I[2]]), c2 = vcross([I[0], I[1], I[2]], [I[3], I[4], I[5]]), d = I[0] * c0[0] + I[1] * c0[1] + I[2] * c0[2]; return { M: M, c: c, I: [c0[0], c1[0], c2[0], c0[1], c1[1], c2[1], c0[2], c1[2], c2[2]].map((x) => x / d) };
  }
  const OFF = 128, ob = new Float64Array(7);
  function offTest(O, k, out, fresh) { // build 189 (Tony's A of 2026-12-17, 16:39; particle/frame.wgsl's offs): stick k glued now at its design's angles and length, as a mend or a join between two joints of the plane
    // glues it, against what its glue holds: out = [end i's bend less its break bend, end j's, its twist less the smaller of them, its pull less its grip, its push less the snap]. A test is past
    // when its number is 0 or more. The bends and the twist from its ends' turns now (bends with the slot's rest ways), its pull and push from its length now
    const St = O.St, C = FBF.PHYS.build, bb = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width), grip = C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain), x = O.x;
    const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], cr = C.glue.cracked, m = O.brk[k], more = (J, e) => O.jb[J] > ((m & 64) === 0 && (m & (36 | (1 << e))) !== 0 ? 1 : 0), si = FBF.frame.share(St.die[k], 0, O.cnt[k] + 1) * (more(i, 0) ? cr : 1), sj = FBF.frame.share(St.die[k], 1, O.cnt[k] + 1) * (more(j, 1) ? cr : 1), l = Math.hypot(x[j * 3] - x[i * 3], x[j * 3 + 1] - x[i * 3 + 1], x[j * 3 + 2] - x[i * 3 + 2]), d = St.k64[k] * (l - St.L64[k]); // build 230: more: other ends at the joint are off too, so after this mend its glue still has a crack, and the new end holds cracked times its strength (glueJ)
    bends(St, k, x, O.q, ob, O.er);
    if (fresh) { const f = FBF.PHYS.spider.fit; out[0] = Math.hypot(ob[0], ob[1], ob[2]) - f.bend * bb * si; out[1] = Math.hypot(ob[3], ob[4], ob[5]) - f.bend * bb * sj; out[2] = Math.abs(ob[6]) - f.bend * bb * Math.min(si, sj); out[3] = l - St.L64[k] - f.gap; out[4] = St.L64[k] - l - f.gap; return out; } // build 205: a new stick (PHYS.spider.fit): she pulls its two joints to it, so it may stand further off than a damaged one. Its pull and its push are lengths here (m)
    out[0] = Math.hypot(ob[0], ob[1], ob[2]) - bb * si; out[1] = Math.hypot(ob[3], ob[4], ob[5]) - bb * sj; out[2] = Math.abs(ob[6]) - bb * Math.min(si, sj); out[3] = d - grip * Math.min(si, sj); out[4] = -d - C.pushSnap;
    return out;
  }
  const ot = new Float64Array(5);
  const ROD = 12; // build 218: the sticks along a line that looseTurns follows at the most
  function looseTurns(O, qp, homes) { // build 218 (particle/frame.wgsl's webT), while the spider's webs pull: a joint with no glued end that holds it, or one on a straight rod that hangs on no firm joint. No glue gives it its turn (or its turn about the rod), and it has no inertia, so it would spin on for good and no stick at it would
    // ever come to fit. The webs set it as the plane's frame (qp) stands, and (build 239) the joint of a part that goes home as the plane's own joints there do (homes). A rod's joints turn about the rod alone, and all of them alike, so no glue feels it
    const St = O.St, nS = St.nS, inc = St.inc, E = St.e64, lnk = St.lnk, held = (q) => (q >> 1) < nS && (O.brk[q >> 1] & (100 | EN.FREE | (1 << (q & 1)))) === 0, L = [-1, -1];
    const line = (j) => { L[0] = -1; L[1] = -1; for (let e = inc[j]; e < inc[j + 1]; e++) { const q = inc[e]; if (!held(q)) continue; if (L[0] < 0) { L[0] = q; continue; } if (L[1] >= 0) return false; const a = (L[0] >> 1) * 3, b = (q >> 1) * 3; if ((E[a + 1] * E[b + 2] - E[a + 2] * E[b + 1]) ** 2 + (E[a + 2] * E[b] - E[a] * E[b + 2]) ** 2 + (E[a] * E[b + 1] - E[a + 1] * E[b]) ** 2 > 0.1) return false; L[1] = q; } return true; }; // the glued ends that hold joint j into L, at most two on one line; false: more, or not on one line
    for (let j = 0; j < O.n; j++) { if (O.gone[j] || !line(j)) continue; const hm = homes && O.pc.lab[j] !== O.pc.main ? homes.get(O.pc.lab[j]) : null, qb = hm ? hm.q : qp, h0 = L[0], h1 = L[1]; let free = true;
      for (const h of [h0, h1]) { let q = h; for (let s = 0; q >= 0 && free; s++) { const f = q ^ 1; if (s >= ROD) free = false; else if (!held(f)) q = -1; else if (!line(lnk[(f >> 1) * 4 + (f & 1)])) free = false; else q = L[0] === f ? L[1] : L[0]; } } // along the rod: to an end that no glue holds, or to a firm joint
      if (!free) continue; const o = j * 4, Q = O.q; for (let c = 0; c < 3; c++) O.w[j * 3 + c] = 0; if (h0 < 0) { for (let c = 0; c < 4; c++) Q[o + c] = qb[c]; continue; }
      const qx = Q[o], qy = Q[o + 1], qz = Q[o + 2], qw = Q[o + 3], e = (h0 >> 1) * 3, tx = 2 * (qy * E[e + 2] - qz * E[e + 1]), ty = 2 * (qz * E[e] - qx * E[e + 2]), tz = 2 * (qx * E[e + 1] - qy * E[e]), a = [E[e] + qw * tx + qy * tz - qz * ty, E[e + 1] + qw * ty + qz * tx - qx * tz, E[e + 2] + qw * tz + qx * ty - qy * tx]; // a: the rod now
      const dw = qb[3] * qw + qb[0] * qx + qb[1] * qy + qb[2] * qz, dx = -qb[3] * qx + qw * qb[0] - (qb[1] * qz - qb[2] * qy), dy = -qb[3] * qy + qw * qb[1] - (qb[2] * qx - qb[0] * qz), dz = -qb[3] * qz + qw * qb[2] - (qb[0] * qy - qb[1] * qx), t = dx * a[0] + dy * a[1] + dz * a[2], l = Math.hypot(t, dw); if (!(l > 1e-6)) continue; const sn = t / l; ltq[0] = sn * a[0]; ltq[1] = sn * a[1]; ltq[2] = sn * a[2]; ltq[3] = dw / l; // the frame's turn from the joint's, its part about the rod
      qmul(ltq, 0, Q, o, ltr, 0); qnorm(ltr, 0); for (let c = 0; c < 4; c++) Q[o + c] = ltr[c]; }
  }
  const ltq = new Float64Array(4), ltr = new Float64Array(4), tw = new Float64Array(3);
  function offs(O) { // build 189: at the slot's end, after the breaks, each stick that is not whole and has both of its joints in the step gets the mark 128 when it stands too far off its design to glue
    // (offTest: any test past), and loses it when it no longer does. A whole stick and a stick with a gone joint have none. A mend of a stick with the mark does nothing (buildPart), so no mend
    // can glue a stick back with a jolt (build 188's fin post: 41 degrees off and 3.75 mm long, 814 N), and the spider takes such a stick off instead (proc/spider.js). It changes no count
    const St = O.St, b = O.brk;
    for (let k = 0; k < St.nS; k++) {
      const m = b[k] & ~OFF; if (m === 0 || O.gone[St.lnk[k * 4]] || O.gone[St.lnk[k * 4 + 1]]) { b[k] = m; continue; }
      offTest(O, k, ot, (m & 64) !== 0); b[k] = ot[0] >= 0 || ot[1] >= 0 || ot[2] >= 0 || ot[3] >= 0 || ot[4] >= 0 ? m | OFF : m;
    }
  }
  // ---- the paper's flaps (build 148; spec 5.4). Tony, 2026-12-12: "they can flap with one stuck edge or more." particle/frame.wgsl's papS is checked against paper(). ----
  // A corner of a square is loose when both edges that meet at it are loose. So a square with one glued edge is a flap: a flat sheet that turns on that edge. A square with two glued
  // edges that meet is a fold: its loose corner's half turns on the diagonal between the two other corners' neighbors. Every other square with a glued edge has no loose corner.
  // The step moves each flap as a rigid sheet on its hinge, by its weight and the air (the flat plate's rule of the air's kernels: a pull of rho cn90 |U| u_n / 2 per area along the
  // sheet's normal, U the air past the sheet and u_n its part along the normal). For a sheet on a hinge that is exactly one point: the sheet's center of percussion, at 2/3 of a
  // flap's reach and 1/2 of a fold's. That point falls as a free point does, keeps its distance from the hinge's line, and its speed along the sheet's normal goes to the air's at
  // the rate rho cn90 |U| / (2 sigma), sigma the paper's mass per area. The rate is the same for both shapes. It is 160 a second at 5 m/s, so the step takes it implicitly.
  // The flap does not push its frame back: its paper's mass stays on the four joints where the frame was made (a quarter each), as for every square.
  // O.pap, PP numbers a square (6 rows of 4): the sheet's way from its hinge in the world (a unit vector), the square's kind, the point's velocity in the world, the cosine of the sheet's angle from
  // its glued place, its way a slot before (for the picture), and the sine of that angle (positive: toward the paper's outside). Rows 3 to 5 are a loose square's (build 149, paperLoose). STOP: a sheet within this angle (rad) past a stop still stands at it, so the
  // rounding of a sheet that lies on its stop cannot let it through (a GPU may join a product and a sum into one rounding).
  const PP = 24, STOP = 1e-4, SUB = 8, vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vunit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : null; };
  function paperLeft(St, brk, s) { // build 152 (particle/frame.wgsl's pleft): square s leaves with its part. It has a glued edge, and each of its glued edges lies on a stick of a part that left
    // (the mark 64). So a flap goes with the half that holds its hinge, and a loose square (no glued edge) flies on by itself
    const m = brk[St.nS + s]; let any = false;
    for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (brk[k] & 36) === 0) { if ((brk[k] & 64) === 0) return false; any = true; } }
    return any;
  }
  function paperGlue(St, brk, s) { // build 224: square s's glued edges, a bit each (particle/frame.wgsl's pglue)
    const m = brk[St.nS + s]; let g = 0; for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (brk[k] & 36) === 0) g |= 1 << e; } return g;
  }
  const SLIDE = 0.5; // build 224: s of game time: how long a sheet that hangs a quarter turn or more takes to its place once its glue holds again. Claude's number
  function paperKind(St, brk, s) { // square s by its glued edges (a peeled edge, a snapped or severed stick and a free edge hold nothing): 0 no loose corner, 1 + e a flap on its one glued edge e, 5 + q a
    // fold with the loose corner q (its glued edges q + 1 and q + 2 meet), 9 no glued edge (the square is loose: from build 149 it flies, paperLoose)
    const m = brk[St.nS + s]; let g = 0;
    for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (brk[k] & 36) === 0) g |= 1 << e; }
    return g === 0 ? 9 : g === 1 ? 1 : g === 2 ? 2 : g === 4 ? 3 : g === 8 ? 4 : g === 6 ? 5 : g === 12 ? 6 : g === 9 ? 7 : g === 3 ? 8 : 0;
  }
  function paperHinge(O, s, K) { // the hinge of square s as a sheet of kind K (1 to 8), at the places and turns as they stand: its two joints (i, j), its middle (cen) and that middle's move
    // in the slot (dc), its reach (R: from the hinge's line to the sheet's far end, from the rest lengths) and its point's distance (l), and its frame: the sheet's glued way from the hinge (u), the
    // paper's outside there (nf), and the axis a = u x nf. free: no frame (a flap whose stick has no glue left at either end turns with its paper), so no stop acts.
    // blocked: a stick of a loose edge is still whole and on the hinge's piece. The paper covers the outside of its sticks (Tony at build 111), so such a stick stops the sheet's way inward
    const St = O.St, x = O.x, xm = O.xm, q = O.q, brk = O.brk, lab = O.pc.lab, NONE = 0xFFFFFFFF, c = (e) => St.sq[s * 8 + (e & 3)], ed = (e) => St.sq[s * 8 + 4 + (e & 3)], X = (J) => [x[J * 3], x[J * 3 + 1], x[J * 3 + 2]];
    const flap = K < 5, e = flap ? K - 1 : K - 5, i = flap ? c(e) : c(e + 1), j = flap ? c(e + 1) : c(e + 3), Xi = X(i), Xj = X(j);
    let R;
    if (flap) { const k1 = ed(e + 1), k3 = ed(e + 3); R = k1 === NONE ? St.L64[k3] : k3 === NONE ? St.L64[k1] : 0.5 * (St.L64[k1] + St.L64[k3]); } // the sides' rest length
    else { const ka = ed(e + 3), kb = ed(e), la = St.L64[ka === NONE ? ed(e + 1) : ka], lb = St.L64[kb === NONE ? ed(e + 2) : kb]; R = la * lb / St.L64[St.nS + 2 * s + ((e + 1) & 1)]; } // the loose corner's height over the diagonal: the two loose edges' rest lengths (a free edge: the edge that faces it), over the diagonal's
    const cen = [0, 1, 2].map((t) => 0.5 * (Xi[t] + Xj[t])), dc = [0, 1, 2].map((t) => 0.5 * ((Xi[t] - xm[i * 3 + t]) + (Xj[t] - xm[j * 3 + t])));
    const face = (edge) => { // a glued edge's face: the face's way from the edge (the paper's way at rest, turned by the turns at its stick's glued ends, square to the stick) and its outside (particle/frame.wgsl's peel)
      const k = ed(edge), b = brk[k], si = St.lnk[k * 4], sj = St.lnk[k * 4 + 1], so = s * 16 + (edge & 3) * 4, pu = [0, 0, 0], r = vunit(vsub(X(sj), X(si)));
      if ((b & 3) === 3 || !r) return null;
      for (let end = 0; end < 2; end++) if (!(b & (1 << end))) { EN.rot(q, (end === 0 ? si : sj) * 4, St.su[so], St.su[so + 1], St.su[so + 2], bv, 0); for (let t = 0; t < 3; t++) pu[t] += bv[t]; }
      const d = vdot(pu, r), u = vunit([pu[0] - d * r[0], pu[1] - d * r[1], pu[2] - d * r[2]]); if (!u) return null;
      const n = vcross(r, u), sd = St.su[so + 3]; return { u: u, n: [sd * n[0], sd * n[1], sd * n[2]] };
    };
    let a = vunit(vsub(Xj, Xi)) || [1, 0, 0], u = null, nf = null, free = false;
    if (flap) { const T = face(e); if (T) { u = T.u; nf = T.n; a = vcross(u, nf); } else free = true; }
    else {
      const t = vsub(X(c(e + 2)), cen), d = vdot(t, a); u = vunit([d * a[0] - t[0], d * a[1] - t[1], d * a[2] - t[2]]) || [0, 0, 1]; // away from the corner between the two glued edges
      const w = vcross(a, u), T = face(e + 1) || face(e + 2);
      if (T) nf = vdot(w, T.n) >= 0 ? w : [-w[0], -w[1], -w[2]]; else { nf = w; free = true; }
      a = vcross(u, nf);
    }
    let blocked = false;
    for (const f of flap ? [e + 1, e + 2, e + 3] : [e + 3, e]) { const k = ed(f); if (k !== NONE && (brk[k] & 36) === 0 && lab[c(f)] === lab[i] && lab[c(f + 1)] === lab[i]) blocked = true; }
    return { flap: flap, e: e, i: i, j: j, R: R, l: flap ? 2 * R / 3 : R / 2, cen: cen, dc: dc, a: a, u: u, nf: nf, free: free, blocked: blocked };
  }
  function paper(O, dt, acc, wind, leave) { // leave (build 150): the number of what leaves the step in this slot (a paper square s: joints + s), or none. One slot of every flap, at the slot's end: the joints' places now (O.x) and a slot before (O.xm), their turns, the breaks and the pieces as they stand. acc: the pull on every
    // joint (gravity in it), wind: the air's velocity in the world, or none
    const St = O.St, P = O.pap, C = FBF.PHYS.build, rate = FBF.PHYS.air.rho * FBF.PHYS.plate.cn90 / (2 * C.paper), x = O.x, W0 = wind || [0, 0, 0];
    for (let s = 0; s < St.nQ; s++) {
      const o = s * PP, K = paperKind(St, O.brk, s), was = P[o + 3];
      if (P[o + 23] > 0.5) puffOn(P, o, dt, acc, W0, rate, O.W); // build 345
      if (EN.bare(O.brk[St.nS + s])) { clear(P, o); P[o + 3] = 11; continue; } // build 156 (particle/frame.wgsl's Q_NONE): a square that is not built has no paper, as one that left
      if (paperLeft(St, O.brk, s)) { clear(P, o); P[o + 3] = 11; continue; } // build 152: a square that a part that left holds by each of its glued edges leaves with the part. A loose square flies on by itself
      if (K === 9) { // build 149: a square with no glued edge flies
        if (was === 11 || (was >= 9 && leave === St.n + s)) { clear(P, o); P[o + 3] = 11; continue; } // build 150: it left the step (kind 11), or it leaves in this slot. Only its kind stays
        paperLoose(O, s, was, dt, acc, W0); if (was < 9 && FBF.loot.kindOf(O.cnt[St.nS + s])) puffAt(O, s); continue;
      }
      // Build 224 (Tony, 2026-12-24, 17:12: "I'm noticing paper hanging that pops into place instead of smoothly sliding."): a sheet that hangs, and whose edges hold again (the spider patched it, or mended a stick under it), is glued in the structure at once,
      // but its picture turns on its old hinge to its place first, with no jump in its speed. Row 3 holds the slide: the angle at its start, its time, and 1 while it runs. Up to build 223 it stood in its place in the next step
      let shut = false; if (was >= 1 && was <= 8 && (K === 0 || (was < 5 && K >= 5 && K <= 8))) { const g = paperGlue(St, O.brk, s), hold = was < 5 ? 1 << (was - 1) : (1 << ((was - 4) & 3)) | (1 << ((was - 3) & 3));
        if ((g & hold) === hold) {
          const H = paperHinge(O, s, was), c = (e) => St.sq[s * 8 + (e & 3)], X = (J) => [x[J * 3], x[J * 3 + 1], x[J * 3 + 2]], b = vunit(vsub(X(H.j), X(H.i))) || [1, 0, 0], perp = (v) => { const d = vdot(v, b); return [v[0] - d * b[0], v[1] - d * b[1], v[2] - d * b[2]]; };
          const f2 = X(c(H.e + 2)), f3 = X(c(H.e + 3)), far = H.flap ? [0, 1, 2].map((t) => 0.5 * (f2[t] + f3[t])) : X(c(H.e)), dT = vunit(perp(vsub(far, H.cen))) || [0, 0, 1], nT = vcross(b, dT), dw = [P[o], P[o + 1], P[o + 2]]; // dT: the sheet's way at its place
          let th0 = P[o + 12], tm = P[o + 13] + dt; if (!(P[o + 14] > 0.5)) { const d0 = vunit(perp(dw)) || dT; th0 = Math.atan2(vdot(d0, nT), vdot(d0, dT)); tm = dt; }
          const T = SLIDE * Math.min(1, 0.3 + 1.4 * Math.abs(th0) / Math.PI), uu = tm / T;
          if (uu < 1) {
            const th = th0 * (1 - uu * uu * uu * (uu * (6 * uu - 15) + 10)), cs = Math.cos(th), sn = Math.sin(th), d1 = [0, 1, 2].map((t) => cs * dT[t] + sn * nT[t]); let cu = 1, sv = 0; if (!H.free) { const c1 = vdot(d1, H.u), s1 = vdot(d1, H.nf), ln = Math.hypot(c1, s1) || 1; cu = c1 / ln; sv = s1 / ln; }
            for (let t = 0; t < 3; t++) { P[o + t] = d1[t]; P[o + 4 + t] = (H.l * d1[t] - H.l * dw[t] + H.dc[t]) / dt; P[o + 8 + t] = dw[t]; } P[o + 7] = cu; P[o + 11] = sv; P[o + 12] = th0; P[o + 13] = tm; P[o + 14] = 1; P[o + 15] = 0; continue;
          }
          shut = true; } }
      if (K === 0) { clear(P, o); continue; }
      P[o + 12] = 0; P[o + 13] = 0; P[o + 14] = 0; P[o + 15] = 0;
      const H = paperHinge(O, s, K), a = H.a, perp = (v) => { const d = vdot(v, a); return [v[0] - d * a[0], v[1] - d * a[1], v[2] - d * a[2]]; };
      if (was !== K) { // a new sheet starts where its paper lies, at its hinge's velocity: its far end at the joints that held it, or at a loose corner's own place when the square was a fold
        const c = (e) => St.sq[s * 8 + (e & 3)], Hf = !shut && was >= 5 && was <= 8 ? paperHinge(O, s, was) : null; // (shut, build 224: it slid to its place, so it starts at its joints)
        const own = (cq) => (Hf && ((was - 5) & 3) === (cq & 3) ? [0, 1, 2].map((t) => Hf.cen[t] + Hf.R * P[o + t]) : [x[c(cq) * 3], x[c(cq) * 3 + 1], x[c(cq) * 3 + 2]]);
        const far = H.flap ? [0, 1, 2].map((t) => 0.5 * (own(H.e + 2)[t] + own(H.e + 3)[t])) : own(H.e), d = vunit(perp(vsub(far, H.cen))) || H.u || vunit(perp([0, 0, 1])) || vunit(perp([1, 0, 0]));
        const u = H.free && H.flap ? d : H.u, nf = H.free && H.flap ? vcross(a, d) : H.nf; let cu = vdot(d, u), sn = vdot(d, nf); const ln = Math.hypot(cu, sn) || 1; cu /= ln; sn /= ln;
        const at = !H.free && H.blocked && sn < 0, d2 = at ? u : d; if (at) { cu = 1; sn = 0; } // a sheet that a stick stops starts on the stick's outside: at its glued place
        for (let t = 0; t < 3; t++) { P[o + t] = d2[t]; P[o + 4 + t] = H.dc[t] / dt; P[o + 8 + t] = d2[t]; }
        P[o + 3] = K; P[o + 7] = cu; P[o + 11] = sn; continue;
      }
      const dw = [P[o], P[o + 1], P[o + 2]], v = [P[o + 4], P[o + 5], P[o + 6]], p0 = [0, 1, 2].map((t) => H.l * dw[t] - H.dc[t]); // the point a slot before, from the hinge's middle now
      const d0 = vunit(perp(dw)) || dw, n0 = vcross(a, d0), v1 = [0, 1, 2].map((t) => v[t] + dt * acc[t]), Wr = vsub(W0, v1), lam = rate * Math.hypot(Wr[0], Wr[1], Wr[2]), kk = lam * dt / (1 + lam * dt) * vdot(Wr, n0);
      const p1 = [0, 1, 2].map((t) => p0[t] + dt * (v1[t] + kk * n0[t])); let d1 = vunit(perp(p1)) || d0, cu = 1, sn = 0;
      if (!H.free) { // the stops, in the hinge's frame: the sheet stops a stick's width short of lying back on its own body, and a stick that is still there stops its way inward
        const c0 = P[o + 7], s0 = P[o + 11], c1 = vdot(d1, H.u), s1 = vdot(d1, H.nf), l1 = Math.hypot(c1, s1) || 1, sd = Math.min(1, C.stick.width / H.R), cd = Math.sqrt(1 - sd * sd), z = c0 * (s1 / l1) - s0 * (c1 / l1);
        cu = c1 / l1; sn = s1 / l1;
        if (z > 0) { if (c0 * sd + s0 * cd >= -STOP && -cd * sn - sd * cu > 0) { cu = -cd; sn = sd; } } // the stop at the back, on the outside: it lies between the angle a slot before and the new one
        else if (z < 0) { const mx = H.blocked ? 1 : -cd, my = H.blocked ? 0 : -sd; if (mx * s0 - my * c0 >= -STOP && cu * my - sn * mx > 0) { cu = mx; sn = my; } } // the stick's stop (the glued place), or the stop at the back on the inside
        d1 = [0, 1, 2].map((t) => cu * H.u[t] + sn * H.nf[t]);
      }
      for (let t = 0; t < 3; t++) { P[o + 8 + t] = dw[t]; P[o + t] = d1[t]; P[o + 4 + t] = (H.l * d1[t] - p0[t]) / dt; }
      P[o + 7] = cu; P[o + 11] = sn;
    }
  }
  // ---- a loose square (build 149; spec 5.4; Tony's call 2A: "It stays in the GPU engine with its own corners, so the same air makes it flutter"). A square with no glued edge is a free flat
  // sheet: its middle's place and velocity, its frame (E1 along its edge 0, E2 from corner 0 toward corner 3, both in the world) and its spin. The air is the flat plate's rule again:
  // a pull of rho cn90 |U| u_n / 2 per area along the normal, at the plate's center of pressure, which lies toward the edge that leads into the air by 3/4 c cos(a) / (4 + pi sin(a))
  // (Kirchhoff's and Rayleigh's plate with a free streamline: c the plate's length along the air, a its angle to the air), and the skin's friction of the air's kernels (Blasius, both
  // sides). The same rule over the turning plate damps its spin about the two axes in its plane, at the rate rho cn90 s / (2 sigma), s from the air's speed and the spin's own
  // (0.375 times the spin times the plate's width: the rule's own torque on a plate that only spins). The skin's friction slows the spin about the normal: a friction that goes
  // with each point's own speed past the air takes that spin at the same rate as the speed along the plate. The slot runs in SUB substeps: the center of pressure makes the plate swing
  // at up to 60 Hz, and each substep takes the air's pull and the damping implicitly. The plate has no added mass of air: the air's kernels have none either.
  // Its rows: 0 its middle from its first corner's joint and the kind (9 flies, 10 rests on the ground), 1 its velocity, 2 its middle a slot before (from that joint's place then),
  // 3 E1, 4 its spin and the slot's time, 5 E2.
  function paperRest(St, s, p, q) { // the rest distance between two corners of square s: a side's stick (a free edge: the edge that faces it), or a diagonal's tie
    p &= 3; q &= 3; if (((p + 2) & 3) === q) return St.L64[St.nS + 2 * s + (p & 1)];
    const e = ((p + 1) & 3) === q ? p : q, k = St.sq[s * 8 + 4 + e]; return St.L64[k === 0xFFFFFFFF ? St.sq[s * 8 + 4 + ((e + 2) & 3)] : k];
  }
  // ---- Feathers that come off (build 345; particle/frame.wgsl's puffAt, puffOn, pclear and plie have the reasons): the square leaves at once, and rows 4 and 5 carry the middle of its three feathers for the picture
  const PUFFS = 5; function clear(P, o) { const n = P[o + 23] > 0.5 ? 16 : PP; for (let t = 0; t < n; t++) P[o + t] = 0; }
  function plie(E1, E2) { const s1 = Math.abs(E1[0]) + Math.abs(E1[1]) + Math.abs(E1[2]), n = [E1[0] / s1, E1[1] / s1], m = E1[2] >= 0 ? n : [(1 - Math.abs(n[1])) * (n[0] >= 0 ? 1 : -1), (1 - Math.abs(n[0])) * (n[1] >= 0 ? 1 : -1)], q = m.map((v) => Math.floor(Math.max(0, Math.min(63, v * 31.5 + 32))));
    const u = vunit(vcross(Math.abs(E1[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], E1)) || [0, 1, 0], a = Math.atan2(vdot(E2, vcross(E1, u)), vdot(E2, u)); return q[0] | (q[1] << 6) | ((Math.floor((a / 6.28318530718 + 1) * 256) & 255) << 12); }
  function puffAt(O, s) { const P = O.pap, o = s * PP, j = O.St.sq[s * 8], R = (r) => [P[o + r], P[o + r + 1], P[o + r + 2]], w = FBF.loot.kindOf(O.cnt[O.St.nS + s]) | (plie(R(12), R(20)) << 4), p = R(0), v = R(4); P.fill(0, o, o + PP); P[o + 3] = 11; for (let t = 0; t < 3; t++) { P[o + 16 + t] = O.x[j * 3 + t] + p[t]; P[o + 20 + t] = v[t]; } P[o + 23] = w; }
  function puffOn(P, o, dt, acc, W0, rate, W) { if (P[o + 19] + dt > PUFFS) { P.fill(0, o + 16, o + PP); return; } const w = [0, 1, 2].map((t) => W0[t] - (P[o + 20 + t] + dt * acc[t])), f = 1 / (1 + rate * Math.hypot(w[0], w[1], w[2]) * dt); let v = w.map((x, t) => W0[t] - x * f); const p = v.map((x, t) => P[o + 16 + t] + dt * x);
    if (W) { const gz = FBF.world.stepZ(W, p[0], p[1]) + 0.005; if (p[2] < gz) { p[2] = gz; v = [0, 0, 0]; } } for (let t = 0; t < 3; t++) { P[o + 16 + t] = p[t]; P[o + 20 + t] = v[t]; } P[o + 19] += dt; }
  function paperLoose(O, s, was, dt, acc, W0) {
    const St = O.St, P = O.pap, o = s * PP, x = O.x, xm = O.xm, NONE = 0xFFFFFFFF, c = (e) => St.sq[s * 8 + (e & 3)], ed = (e) => St.sq[s * 8 + 4 + (e & 3)], X = (J) => [x[J * 3], x[J * 3 + 1], x[J * 3 + 2]], Xo = (J) => [xm[J * 3], xm[J * 3 + 1], xm[J * 3 + 2]];
    const C = FBF.PHYS.build, rho = FBF.PHYS.air.rho, nu = FBF.PHYS.air.nu, cn = FBF.PHYS.plate.cn90, sig = C.paper, La = St.L64[ed(0) === NONE ? ed(2) : ed(0)], Lb = St.L64[ed(1) === NONE ? ed(3) : ed(1)], j0 = c(0), X0 = X(j0), d0 = vsub(X0, Xo(j0));
    const put = (off, K, v, offp, E1, om, E2) => { for (let t = 0; t < 3; t++) { P[o + t] = off[t]; P[o + 4 + t] = v[t]; P[o + 8 + t] = offp[t]; P[o + 12 + t] = E1[t]; P[o + 16 + t] = om[t]; P[o + 20 + t] = E2[t]; } P[o + 3] = K; P[o + 7] = 0; P[o + 11] = 0; P[o + 15] = 0; P[o + 19] = dt; P[o + 23] = 0; };
    const add = (a, b, f) => [a[0] + f * b[0], a[1] + f * b[1], a[2] + f * b[2]], offo = [P[o], P[o + 1], P[o + 2]];
    if (was === 10) { put(add(offo, d0, -1), 10, [0, 0, 0], offo, [P[o + 12], P[o + 13], P[o + 14]], [0, 0, 0], [P[o + 20], P[o + 21], P[o + 22]]); return; } // it rests: its place in the world stays
    if (was !== 9) { // a new loose square starts as its paper moves: from its four corners' places and velocities. A corner lies at the joint that held it. A flap's two far corners lie on
      // its sheet, where the picture draws them (paperCorners): from the hinge's first joint, along the hinge and along the sheet's way by the corner's rest place, which the rest
      // lengths give (its distances from the hinge's two joints: a side's stick or a diagonal's tie). A fold opens flat at its joints
      const Xc = [0, 1, 2, 3].map((e) => X(c(e))), Vc = [0, 1, 2, 3].map((e) => { const q = vsub(Xc[e], Xo(c(e))); return [q[0] / dt, q[1] / dt, q[2] / dt]; });
      if (was >= 1 && was <= 4) {
        const H = paperHinge(O, s, was), e = was - 1, e1 = (e + 1) & 3, Xi = Xc[e], Vi = Vc[e], hv = vsub(Xc[e1], Xi), hl = Math.hypot(hv[0], hv[1], hv[2]), a = hl > 1e-12 ? [hv[0] / hl, hv[1] / hl, hv[2] / hl] : H.a, dV = vsub(Vc[e1], Vi), dVa = vdot(dV, a);
        const ad = hl > 1e-12 ? [(dV[0] - dVa * a[0]) / hl, (dV[1] - dVa * a[1]) / hl, (dV[2] - dVa * a[2]) / hl] : [0, 0, 0]; // the rate of the hinge's own way
        const dw = [P[o], P[o + 1], P[o + 2]], d = vunit(add(dw, a, -vdot(dw, a))) || dw, dd = [0, 1, 2].map((t) => (P[o + 4 + t] - H.dc[t] / dt) / H.l); // the sheet's way, and its rate: its point's velocity past the hinge's middle, over the point's distance
        const Lh = paperRest(St, s, e, e1);
        for (const cq of [(e + 2) & 3, (e + 3) & 3]) { const di = paperRest(St, s, cq, e), dj = paperRest(St, s, cq, e1), al0 = (Lh * Lh + di * di - dj * dj) / (2 * Lh), be = Math.sqrt(Math.max(di * di - al0 * al0, 0)); Xc[cq] = [0, 1, 2].map((t) => Xi[t] + al0 * a[t] + be * d[t]); Vc[cq] = [0, 1, 2].map((t) => Vi[t] + al0 * ad[t] + be * dd[t]); }
      }
      const E1 = vunit(vsub(Xc[1], Xc[0])) || [1, 0, 0], t3 = vsub(Xc[3], Xc[0]), E2 = vunit(add(t3, E1, -vdot(t3, E1))) || vunit(vcross([0, 0, 1], E1)) || [0, 1, 0];
      const cen = [0, 1, 2].map((k) => 0.25 * (Xc[0][k] + Xc[1][k] + Xc[2][k] + Xc[3][k])), v = [0, 1, 2].map((k) => 0.25 * (Vc[0][k] + Vc[1][k] + Vc[2][k] + Vc[3][k]));
      const d1 = vsub(Xc[2], Xc[0]), d2 = vsub(Xc[3], Xc[1]), S = add(vcross(d1, vsub(Vc[2], Vc[0])), vcross(d2, vsub(Vc[3], Vc[1])), 1), cx = vcross(d1, d2), c2 = vdot(cx, cx), T = vdot(d1, d1) + vdot(d2, d2), s1 = vdot(d1, S), s2 = vdot(d2, S), sn = vdot(cx, S);
      // the spin of a rigid sheet from its diagonals' ends: with S = d1 x (w x d1) + d2 x (w x d2), the spin in the sheet is (d1 (d1.S) + d2 (d2.S)) / |d1 x d2|^2, and about its normal n it is (S.n) / (|d1|^2 + |d2|^2)
      const om = c2 > 1e-24 ? [0, 1, 2].map((k) => (d1[k] * s1 + d2[k] * s2) / c2 + cx[k] * sn / (c2 * T)) : [0, 0, 0];
      const off = vsub(cen, X0); put(off, 9, v, add(add(off, v, -dt), d0, 1), E1, om, E2); return;
    }
    let p = add(offo, d0, -1), v = [P[o + 4], P[o + 5], P[o + 6]], E1 = [P[o + 12], P[o + 13], P[o + 14]], E2 = [P[o + 20], P[o + 21], P[o + 22]], om = [P[o + 16], P[o + 17], P[o + 18]];
    const hs = dt / SUB, I1 = Lb * Lb / 12, I2 = La * La / 12, I3 = I1 + I2, kr = rho * cn / (2 * sig); // the plate's inertia about E1, E2 and its normal, over its mass
    for (let k = 0; k < SUB; k++) {
      const n = vcross(E1, E2), v1 = add(v, acc, hs), W = vsub(W0, v1), sp = Math.hypot(W[0], W[1], W[2]), Wn = vdot(W, n), Wt = add(W, n, -Wn), ut = Math.hypot(Wt[0], Wt[1], Wt[2]), th = ut > 1e-9 ? [Wt[0] / ut, Wt[1] / ut, Wt[2] / ut] : E1;
      const ch = Math.hypot(La * vdot(th, E1), Lb * vdot(th, E2)), lam = kr * sp, lt = 1.328 * rho * ut / (sig * Math.sqrt(Math.max(ut * ch / nu, 100))), Wn2 = Wn / (1 + lam * hs), f2 = 1 / (1 + lt * hs);
      v = [0, 1, 2].map((t) => W0[t] - Wn2 * n[t] - f2 * Wt[t]); // the air's pull and the skin's friction, each implicit in the air's own speed past the plate
      const sa = sp > 1e-9 ? Math.abs(Wn) / sp : 0, ca = sp > 1e-9 ? ut / sp : 0, ecp = 0.75 * ch * ca / (4 + Math.PI * sa), tq = vcross(th, n).map((q) => -ecp * lam * Wn2 * q); // the pull's torque over the mass, at the center of pressure
      const w1 = vdot(om, E1), w2 = vdot(om, E2), w3 = vdot(om, n), lr = kr * Math.sqrt(sp * sp + 0.140625 * (w1 * w1 * Lb * Lb + w2 * w2 * La * La));
      const u3 = Math.sqrt(ut * ut + 0.09 * w3 * w3 * (La * La + Lb * Lb)), l3 = 1.328 * rho * u3 / (sig * Math.sqrt(Math.max(u3 * ch / nu, 100))); // the skin's friction on the spin about the normal: the friction's own rate, at the speed along the plate and the spin's own (0.3 of the diagonal from the middle)
      const n1 = (w1 + hs * (vdot(tq, E1) + (I2 - I3) * w2 * w3) / I1) / (1 + lr * hs), n2 = (w2 + hs * (vdot(tq, E2) + (I3 - I1) * w3 * w1) / I2) / (1 + lr * hs), n3 = (w3 + hs * (I1 - I2) * w1 * w2 / I3) / (1 + l3 * hs);
      om = [0, 1, 2].map((t) => n1 * E1[t] + n2 * E2[t] + n3 * n[t]);
      const r1 = vcross(om, E1), r2 = vcross(om, E2); E1 = vunit(add(E1, r1, hs)) || E1; const e2 = add(E2, r2, hs); E2 = vunit(add(e2, E1, -vdot(e2, E1))) || E2;
      p = add(p, v, hs);
    }
    let K = 9;
    const gz = O.W ? FBF.world.stepZ(O.W, X0[0] + p[0], X0[1] + p[1]) : 0; // build 198: the ground under its middle (the mesh's height there; build 199: none outside the valley's mesh)
    if (O.W && X0[2] + p[2] - 0.5 * (La * Math.abs(E1[2]) + Lb * Math.abs(E2[2])) <= gz) { // its lowest corner at the ground: it lies flat there and rests
      E1 = vunit([E1[0], E1[1], 0]) || [1, 0, 0]; const s2 = vcross(E1, E2)[2] >= 0 ? 1 : -1; E2 = [-s2 * E1[1], s2 * E1[0], 0]; p[2] = gz - X0[2]; v = [0, 0, 0]; om = [0, 0, 0]; K = 10;
    }
    put(p, K, v, offo, E1, om, E2);
  }
  function paperCorners(St, P, s, X, Xm, al, out) { // square s's four corners as the page draws them (render/draw.wgsl's pcorners), 3 numbers each into out: a joint's place between the two newest
    // steps (X now, Xm a slot before, blended at al), or a loose corner's own: from its hinge's first joint, along the hinge by its rest place there and along the sheet's way (between its
    // two newest, square to the hinge) by its rest distance from the hinge's line. It returns the kind
    const K = P[s * PP + 3], c = (e) => St.sq[s * 8 + (e & 3)], J = (i) => [0, 1, 2].map((t) => Xm[i * 3 + t] + al * (X[i * 3 + t] - Xm[i * 3 + t])), R0 = (i) => [St.pos[i * 4], St.pos[i * 4 + 1], St.pos[i * 4 + 2]];
    for (let e = 0; e < 4; e++) { const p = J(c(e)); for (let t = 0; t < 3; t++) out[e * 3 + t] = p[t]; }
    if (K === 9 || K === 10) { // a loose square: its middle between its two newest places, its frame turned back by its spin over the rest of the slot, and each corner by its rest place in that frame
      const o = s * PP, Rc = [0, 1, 2, 3].map((e) => R0(c(e))), cen0 = [0, 1, 2].map((t) => 0.25 * (Rc[0][t] + Rc[1][t] + Rc[2][t] + Rc[3][t])), F1 = vunit(vsub(Rc[1], Rc[0])) || [1, 0, 0], t3 = vsub(Rc[3], Rc[0]), d3 = vdot(t3, F1), F2 = vunit([t3[0] - d3 * F1[0], t3[1] - d3 * F1[1], t3[2] - d3 * F1[2]]) || [0, 1, 0];
      const Cj = J(c(0)), Cm = [0, 1, 2].map((t) => Cj[t] + P[o + 8 + t] + al * (P[o + t] - P[o + 8 + t])), back = (1 - al) * P[o + 19], rot = [back * P[o + 16], back * P[o + 17], back * P[o + 18]], E1s = [P[o + 12], P[o + 13], P[o + 14]], E2s = [P[o + 20], P[o + 21], P[o + 22]];
      const r1 = vcross(rot, E1s), r2 = vcross(rot, E2s), E1 = vunit(vsub(E1s, r1)) || E1s, e2 = vsub(E2s, r2), dd = vdot(e2, E1), E2 = vunit([e2[0] - dd * E1[0], e2[1] - dd * E1[1], e2[2] - dd * E1[2]]) || E2s;
      for (let e = 0; e < 4; e++) { const w = vsub(Rc[e], cen0), a1 = vdot(w, F1), a2 = vdot(w, F2); for (let t = 0; t < 3; t++) out[e * 3 + t] = Cm[t] + a1 * E1[t] + a2 * E2[t]; }
      return K;
    }
    if (K < 1 || K > 8) return K;
    const flap = K < 5, e = flap ? K - 1 : K - 5, i = flap ? c(e) : c(e + 1), j = flap ? c(e + 1) : c(e + 3), Pi = J(i), a = vunit(vsub(J(j), Pi)) || [1, 0, 0], a0 = vunit(vsub(R0(j), R0(i))), o = s * PP;
    const m = [0, 1, 2].map((t) => P[o + 8 + t] + al * (P[o + t] - P[o + 8 + t])), md = vdot(m, a), d = vunit([m[0] - md * a[0], m[1] - md * a[1], m[2] - md * a[2]]) || [P[o], P[o + 1], P[o + 2]];
    for (const cq of flap ? [e + 2, e + 3] : [e]) { const w = vsub(R0(c(cq)), R0(i)), al0 = vdot(w, a0), be = Math.hypot(w[0] - al0 * a0[0], w[1] - al0 * a0[1], w[2] - al0 * a0[2]); for (let t = 0; t < 3; t++) out[(cq & 3) * 3 + t] = Pi[t] + al0 * a[t] + be * d[t]; }
    return K;
  }
  function energy(O) { // the frame's strain energy and kinetic energy now
    const St = O.St; let E = 0, K = 0;
    for (let k = 0; k < St.nL; k++) E += EN.link(St, k, O.x, O.q, O.L, St.kg, St.kt, null, O.brk).E;
    for (let i = 0; i < O.n; i++) K += 0.5 * O.m[i] * (O.v[i * 3] ** 2 + O.v[i * 3 + 1] ** 2 + O.v[i * 3 + 2] ** 2);
    return { E: E, K: K };
  }
  function shapeKept(St, X, on, brk, near) { // build 234 (Tony, 2026-12-25, 06:54: "The whole plane is gone after a hard hit, still."): how much of a crashed plane is still the plane: the most of its joints (on: 1 each) that stand within near m of their places in the design, on one rigid placement of it. The search starts at each of the four largest
    // parts that whole sticks hold, and takes in what fits. X: the joints' places (3 a joint), brk: the sticks' marks. Returns the count of joints (joints), of those that stand together (kept), and of the largest such part (part)
    const n = St.n, G = Int32Array.from({ length: n }, (_, i) => i), root = (j) => { while (G[j] !== j) { G[j] = G[G[j]]; j = G[j]; } return j; }, P = new Float64Array(3 * n), F = new Float64Array(19), parts = new Map(); let all = 0, kept = 0;
    for (let k = 0; k < St.nS; k++) if ((brk[k] & 103) === 0) { const a = root(St.lnk[k * 4]), b = root(St.lnk[k * 4 + 1]); if (a !== b) G[Math.max(a, b)] = Math.min(a, b); }
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) P[i * 3 + c] = St.pos[i * 4 + c]; if (!on[i]) continue; all++; const q = root(i); if (!parts.has(q)) parts.set(q, []); parts.get(q).push(i); }
    const list = [...parts.values()].sort((a, b) => b.length - a.length);
    for (const p of list.slice(0, 4)) { let W = new Float64Array(n); for (const i of p) W[i] = 1; if (p.length < 4) continue;
      for (let t = 0; t < 12; t++) { fit({ n: n, m: W }, P, X, F); const w = new Float64Array(n); let c = 0; for (let i = 0; i < n; i++) if (on[i]) { let d = 0; for (let a = 0; a < 3; a++) { const u = F[3 + a] + F[6 + a * 3] * (P[i * 3] - F[0]) + F[7 + a * 3] * (P[i * 3 + 1] - F[1]) + F[8 + a * 3] * (P[i * 3 + 2] - F[2]) - X[i * 3 + a]; d += u * u; } if (d < near * near) { w[i] = 1; c++; } } kept = Math.max(kept, c); if (c < 4) break; W = w; } }
    return { joints: all, kept: kept, part: list.length ? list[0].length : 0 };
  }
  return { solve6: solve6, rocks: rocks, rockStick: rockStick, rockPaper: rockPaper, RKN: RKN, RKW: RKW, shapeKept: shapeKept, putWebs: putWebs, webbed: webbed, glueJ: glueJ, holdOf: holdOf, biteOf: biteOf, biteEdges: biteEdges, over: over, offTest: offTest, offs: offs, piecesOf: piecesOf, rigidPieces: rigidPieces, pieceSums: pieceSums, pieceLineAt: pieceLineAt, shareAt: shareAt, coarseAt: coarseAt, segSeg: segSeg, make: make, reset: reset, home: home, step: step, energy: energy, bestTurn: bestTurn, fit: fit, flapJoin: flapJoin, setFlap: setFlap, qToM: qToM, world: world, brkOf: brkOf, peelOf: peelOf, breaks: breaks, lineAt: lineAt, pieces: pieces, searchStep: searchStep, settle: settle, rigidMove: rigidMove, pieceCountsOf: pieceCounts, PP: PP, paperKind: paperKind, shapeOf: shapeOf, acrossOf: acrossOf, squareOf: squareOf, paperLeft: paperLeft, paperHinge: paperHinge, paper: paper, paperCorners: paperCorners, leavePart: leavePart, buildPart: buildPart, takePart: takePart, parts: { G: G, gradient: gradient, touch: touch, restart: restart, limbsMove: limbsMove } };
})();
