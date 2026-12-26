// The frame's energy, link by link, in f64 on the CPU (call A). The GPU's step has its own copy of this math in WGSL; this one makes the
// coarse correction's matrices (proc/blocks.js) and runs the CPU step that checks the GPU (test/cpu_step.js). Places x: 3 a joint. Turns q: 4 a joint
// (x, y, z, w), each the joint's turn from rest. A stick pulls and pushes along its length (k/2 (l - L)^2), each glued end bends against
// its joint's turn (kg/2 |R(q) e0 - e|^2), and it twists between its joints (kt/2 tau^2). A paper tie pulls the same way, as build 94's
// crossing ties of G t on each paper square, but it never pushes: paper holds no force under compression (Tony at build 117), and the
// paper never tears (Tony at build 111). A tie stands for its square's tension field along its diagonal, whose strips run from edge to edge,
// so it holds the share of them with both edges glued (share). A stick with a cracked glued end holds push only (Tony's call 2A at build 112),
// and a tack: each cracked end's glue string pulls with the glue's tack, rising over the glue's thickness and fading to nothing at its fade, where the
// link severs (tack, build 128: Tony's 2B at build 117 and his A at build 118). A severed stick (bit 5) holds nothing, as a snapped one (bit 2).
// Build 94's frame model when small. Build 234: what broke still takes work: a cracked end drags against its turn, and a snapped stick's halves push while they fold (link).
// The glue's loss (spec 5.7) joins a step's glue terms: gl holds each stick's rest directions at its two ends and its twist's rest for
// the step, and the factor on kg and kt (test/cpu_step.js's glueRest). Without gl: the strain alone.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.energy = (function () {
  'use strict';
  function tack(dl, nc, out) { // a cracked stick's tack at its stretch dl > 0, shared between its nc cracked ends (particle/frame.wgsl's tackF and tackE): each end's string pulls with the tack T, rising
    // over the glue's thickness t (ks = T (1 - t / F) / t, so the pull is continuous) and fading to nothing at the fade F. out: the link's energy, its pull, and its stiffness for the block
    const G = FBF.PHYS.build.glue, T = G.tack, F = G.fade, t = G.t, ks = T * (1 - t / F) / t, g = dl / nc, x = Math.min(g, F);
    out[0] = nc * (x <= t ? 0.5 * ks * x * x : 0.5 * ks * t * t + T * ((x - t) - (x * x - t * t) / (2 * F))); out[1] = g <= t ? ks * g : T * Math.max(0, 1 - g / F); out[2] = g <= t ? ks / nc : out[1] / dl; // (build 227: while the pull fades its own slope is negative, so the matrix takes the pull over the stretch. With no stiffness for it a loose joint's step ran past the point where the stick closes, and the whole plane's correction was refused with it)
    return out;
  }
  function fold(L, l) { // build 234 (Tony, 2026-12-25, 06:54: "These are still smashing down to little lumps in a hard crash."): the push (N) between the joints of a snapped stick of the length L that stand l apart (l < L), as its two halves fold about the break. Its splinters hold PHYS.build.splinters of the
    // wood's strength M, and the break stands sqrt(L^2 - l^2) / 2 beside the line between the joints, so the push is 2 M / sqrt(L^2 - l^2), and at the most what snaps a stick. In steps of 1/256 N, as the GPU keeps it (particle/frame.wgsl's glue0)
    const C = FBF.PHYS.build, M = C.splinters * C.rupture * Math.pow(C.stick.width, 3) / 6; return Math.floor(256 * Math.min(C.pushSnap, 2 * M / Math.sqrt((L - l) * (L + l))) + 0.5) / 256;
  }
  const TK = new Float64Array(3), WEB = 256, FREE = 512; // WEB (build 231): the mark of a damaged stick with one of the spider's webs along it. FREE (build 239): while the float carries the plane and she brings what lies beyond this stick home (test/cpu_step.js's putWebs), it holds nothing, and no paper
  function web(x, out, P, push, pull) { // build 231 (particle/frame.wgsl's tackF and tackE): a web x m past the length that it has in this slot (test/cpu_step.js's glueRest): it pulls and pushes, with PHYS.spider.web.stiff up to its most pull, so it holds its two joints at that length against the air's load. P: its most pull in this slot (webRest), push: the share of that with which it pushes, pull (build 234): 0 for a snapped stick's halves, which only push. out: its energy, its pull, and its stiffness for the block
    const W = FBF.PHYS.spider.web, F = x < 0 ? P * push : P * pull, y = Math.abs(x), xm = F / W.stiff;
    if (y <= xm) { out[0] = 0.5 * W.stiff * x * x; out[1] = W.stiff * x; out[2] = W.stiff; } else { out[0] = F * (y - 0.5 * xm); out[1] = x > 0 ? F : -F; out[2] = F / y; }
    return out;
  }
  function make() { return { E: 0, g: new Float64Array(12), H: new Float64Array(144) }; } // one link's energy, its gradient (i's place and turn, then j's) and its 12 by 12 Gauss-Newton block
  function rot(q, o, v0, v1, v2, out, oo) { // the turn q (at o) applied to (v0, v1, v2)
    const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3], tx = 2 * (y * v2 - z * v1), ty = 2 * (z * v0 - x * v2), tz = 2 * (x * v1 - y * v0);
    out[oo] = v0 + w * tx + (y * tz - z * ty); out[oo + 1] = v1 + w * ty + (z * tx - x * tz); out[oo + 2] = v2 + w * tz + (x * ty - y * tx);
  }
  function put(H, r, c, M, s) { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) H[(r + a) * 12 + c + b] += s * M[a * 3 + b]; } // a 3 by 3 block M times s, at row r and column c of the 12 by 12
  function putT(H, r, c, M, s) { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) H[(r + a) * 12 + c + b] += s * M[b * 3 + a]; } // its transpose
  const Q = new Float64Array(9), A3 = new Float64Array(9), Pe = new Float64Array(9), gv = new Float64Array(3), ee = new Float64Array(3), Gm = new Float64Array(9), Hdd = new Float64Array(9), Hdt = new Float64Array(9), Htt = new Float64Array(9), Ht = new Float64Array(9), rr = new Float64Array(6); // scratch, so a call makes no garbage
  // Build 221 (Tony, 2026-12-24, 09:57: "Put sticks across the diagonal as needed for the depapering process. We might be about to add a ton of structure that only exists when paper is short and is taken down when papered. This needs to not calc while
  // it's dead. Let's actually just add a state to the existing paper calcs and draw the stick."): a square with no paper (the low 8 bits of its mark all set) can hold a stick across a diagonal: ACROSS, with OTHER when it runs between the corners 1 and 3
  // (none: 0 and 2), and SPLIT when its glue let go, so that it holds nothing. Its square's two ties then hold as that stick does: each of the two pulls with the stick's own stiffness on its length (St.across: over the paper's). When the square
  // leans one way the one tie pulls, and when it leans the other way the other one pulls, as one stick across pulls and pushes. So the solve has no new law, and with paper on the square no new sum
  const ACROSS = 256, OTHER = 512, SPLIT = 1024, bare = (m) => (m & 255) === 255;
  const loose = (St, brk, s) => { for (let e = 0; e < 4; e++) { const ks = St.sq[s * 8 + 4 + e]; if (ks !== 0xFFFFFFFF && (brk[ks] & FREE)) return true; } return false; }; // build 239: a square at a stick that is free holds nothing meanwhile, neither its paper nor a stick across it, and it keeps its glue
  function share(St, brk, k) { const s = (k - St.nS) >> 1, m = brk[St.nS + s]; return loose(St, brk, s) ? 0 : m < ACROSS ? paper(St, brk, k) : m & SPLIT ? 0 : St.across[k - St.nS]; } // tie k's stiffness over the paper's own when whole: its paper's share, or that of the stick across
  const lies = (m, w) => m >= ACROSS && (m & OTHER ? 1 : 0) === w; // does the square of the mark m hold a stick along its tie w
  function joins(St, brk, k) { const t = k - St.nS, m = brk[St.nS + (t >> 1)]; return loose(St, brk, t >> 1) ? false : m < ACROSS ? paper(St, brk, k) > 0 : (m & SPLIT) === 0 && lies(m, t & 1); } // does tie k join its two joints into one piece: paper that holds, or the stick across from the one to the other
  function paper(St, brk, k) { // paper tie k's share of its square's tension field: half its strips run from edge to edge past one of the
    // other corners, so each half holds while both of its edges are glued (an edge lets go when it peels or its stick snaps). Tie A (corners 0 and 2):
    // edges 0 and 1, and 2 and 3. Tie B (corners 1 and 3): edges 0 and 3, and 1 and 2. brk: each stick's breaks, then each square's peeled edges
    const t = k - St.nS, s = t >> 1, m = brk[St.nS + s], a = (e) => { const ks = St.sq[s * 8 + 4 + e]; return ks !== 0xFFFFFFFF && ((m >> e) & 1) === 0 && (brk[ks] & 36) === 0 ? 1 : 0; }; // an edge lets go when it peels, or its stick snaps or severs; a strip's free edge (no stick) holds nothing
    return (t & 1) === 0 ? 0.5 * (a(0) * a(1) + a(2) * a(3)) : 0.5 * (a(0) * a(3) + a(1) * a(2));
  }
  function link(St, k, x, q, O, kg, kt, gl, brk) { // link k's energy, gradient and block at places x and turns q, into O; gl: the step's glue (its loss joined in, and each tie's share), or none; brk: each link's
    // breaks (bit 0 its glued end i broken, bit 1 its end j, bit 2 the stick snapped: particle/frame.wgsl's B_I, B_J and B_SNAP), then each square's peeled edges, or none
    const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], L = St.L64[k], ka = St.k64[k] * (k < St.nS ? 1 : gl ? gl.share[k - St.nS] : brk ? share(St, brk, k) : 1), g = O.g, H = O.H, mk = brk && k < St.nS ? brk[k] : 0, wb = gl && gl.on[k] > 0, fd = wb && gl.on[k] === 3, b = wb ? (mk & 36 ? 3 : mk & 3) : mk, dr = gl && gl.drag > 0 && !wb; // wb (build 231): a web holds this stick's place in this slot, a snapped or severed one's too, or lies along this diagonal of a square with no paper (test/cpu_step.js's webRest). fd (build 234): the halves of a snapped stick push on each other in its place. dr: its cracked ends drag
    g.fill(0); H.fill(0);
    if ((b & 36) || (mk & (FREE | 64))) { O.E = 0; return O; } // a snapped or severed stick holds nothing, nor one that is free for now, nor (build 255) one that is not built
    const dx = x[j * 3] - x[i * 3], dy = x[j * 3 + 1] - x[i * 3 + 1], dz = x[j * 3 + 2] - x[i * 3 + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz), e0 = dx / l, e1 = dy / l, e2 = dz / l;
    const nc = k < St.nS ? (b & 1) + ((b >> 1) & 1) : 0, tk = wb ? web(l - L - gl.u0[k], TK, gl.wp[k], gl.on[k] === 2 ? FBF.PHYS.spider.web.weak : 1, fd ? 0 : 1) : nc && l > L ? tack(l - L, nc, TK) : null; // a cracked stick's tack, or the web in its place
    const kx = wb ? 0 : k >= St.nS ? (l < L ? 0 : ka) : (b & 3) && l > L ? 0 : ka, f = kx * (l - L) + (tk ? tk[1] : 0); // a paper tie pulls but never pushes (Tony at build 117: paper holds no force under compression), and a stick with a cracked end holds push only (Tony's call 2A at build 112: cracked glue cannot pull)
    const w = 1.220703125e-4 * L, d = l - L, kh = (wb ? 0 : k >= St.nS ? ka * Math.min(1, Math.max(0, 1 + d / w)) : (b & 3) ? ka * Math.min(1, Math.max(0, 1 - d / w)) : ka) + (tk ? tk[2] : 0); // the block's stiffness: a one-sided link's stiffness fades to nothing over 1024 f32 ulps of its length past taut (frame.wgsl's kAxH), so each implementation's rounding moves the block by about 0.1% and makes no jump
    let E = 0.5 * kx * (l - L) * (l - L) + (tk ? tk[0] : 0);
    g[6] = f * e0; g[7] = f * e1; g[8] = f * e2; g[0] = -g[6]; g[1] = -g[7]; g[2] = -g[8];
    const ft = Math.max(0, f / l); ee[0] = e0; ee[1] = e1; ee[2] = e2;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { Pe[a * 3 + b] = (a === b ? 1 : 0) - ee[a] * ee[b]; A3[a * 3 + b] = kh * ee[a] * ee[b] + ft * Pe[a * 3 + b]; } // the pull, and its sideways stiffness in tension
    put(H, 0, 0, A3, 1); put(H, 6, 6, A3, 1); put(H, 0, 6, A3, -1); put(H, 6, 0, A3, -1);
    if (k < St.nS) {
      const r0 = St.e64[k * 3], r1 = St.e64[k * 3 + 1], r2 = St.e64[k * 3 + 2];
      if (gl) { kg *= gl.f; kt *= gl.f; }
      const s = wb ? Math.sqrt(l * l + FBF.PHYS.build.stick.width * FBF.PHYS.build.stick.width) : l, b0 = dx / s, b1 = dy / s, b2 = dz / s; // build 259 (particle/frame.wgsl's lever): the lever of the stick's bends: its length now, and under a web never less than the wood's width, and the way of its bends
      if (wb) { ee[0] = b0; ee[1] = b1; ee[2] = b2; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) Pe[a * 3 + b] = (a === b ? 1 : 0) - ee[a] * ee[b]; }
      for (let a = 0; a < 9; a++) Q[a] = Pe[a] / s;
      for (let end = 0; end < 2; end++) { // each glued end: kg/2 |gv - e|^2, gv = R(q_E) e0 (with the glue's loss: the step's rest direction at this end). A cracked end drags (build 234): from the place where it stopped it holds with the glue's own stiffness up to its break bend, and past that with the moment at which it broke (gl.drag: that bend, 0: it bends freely)
        const off = (b & (1 << end)) !== 0; let ke = off ? (wb && !fd ? kg * FBF.PHYS.spider.web.turn : dr ? kg / gl.f : 0) : kg; if (ke === 0) continue; // (build 231: at a cracked end a web holds with a share of the glue's stiffness)
        const Ej = end === 0 ? i : j, to = end === 0 ? 3 : 9, eo = k * 6 + end * 3;
        if (gl) rot(q, Ej * 4, gl.e[eo], gl.e[eo + 1], gl.e[eo + 2], gv, 0); else rot(q, Ej * 4, r0, r1, r2, gv, 0);
        const r_0 = gv[0] - b0, r_1 = gv[1] - b1, r_2 = gv[2] - b2;
        const rr = r_0 * r_0 + r_1 * r_1 + r_2 * r_2, rl = off && dr ? Math.sqrt(rr) : 0; if (rl > 0 && rl > gl.drag) { E += ke * gl.drag * (rl - 0.5 * gl.drag); ke *= gl.drag / rl; } else E += 0.5 * ke * rr;
        const q0 = Q[0] * r_0 + Q[1] * r_1 + Q[2] * r_2, q1 = Q[3] * r_0 + Q[4] * r_1 + Q[5] * r_2, q2 = Q[6] * r_0 + Q[7] * r_1 + Q[8] * r_2;
        g[6] -= ke * q0; g[7] -= ke * q1; g[8] -= ke * q2; g[0] += ke * q0; g[1] += ke * q1; g[2] += ke * q2;
        g[to] += ke * (gv[1] * r_2 - gv[2] * r_1); g[to + 1] += ke * (gv[2] * r_0 - gv[0] * r_2); g[to + 2] += ke * (gv[0] * r_1 - gv[1] * r_0);
        Gm[0] = 0; Gm[1] = -gv[2]; Gm[2] = gv[1]; Gm[3] = gv[2]; Gm[4] = 0; Gm[5] = -gv[0]; Gm[6] = -gv[1]; Gm[7] = gv[0]; Gm[8] = 0;
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
          let s1 = 0, s2 = 0; for (let c = 0; c < 3; c++) { s1 += Q[a * 3 + c] * Q[c * 3 + b]; s2 += Q[a * 3 + c] * Gm[c * 3 + b]; }
          Hdd[a * 3 + b] = ke * (wb ? Q[a * 3 + b] / s : s1); Hdt[a * 3 + b] = ke * s2; Htt[a * 3 + b] = ke * ((a === b ? 1 : 0) - gv[a] * gv[b]);
        }
        put(H, 0, 0, Hdd, 1); put(H, 6, 6, Hdd, 1); put(H, 0, 6, Hdd, -1); put(H, 6, 0, Hdd, -1);
        put(H, 6, to, Hdt, 1); put(H, 0, to, Hdt, -1); putT(H, to, 6, Hdt, 1); putT(H, to, 0, Hdt, -1); put(H, to, to, Htt, 1);
      }
      const ax = q[i * 4], ay = q[i * 4 + 1], az = q[i * 4 + 2], aw = q[i * 4 + 3], bx = q[j * 4], by = q[j * 4 + 1], bz = q[j * 4 + 2], bw = q[j * 4 + 3]; // the turn of q_j against q_i: conj(q_i) q_j, w >= 0
      let rw = aw * bw + ax * bx + ay * by + az * bz, rx = aw * bx - ax * bw - ay * bz + az * by, ry = aw * by + ax * bz - ay * bw - az * bx, rz = aw * bz - ax * by + ay * bx - az * bw;
      if (rw < 0) { rw = -rw; rx = -rx; ry = -ry; rz = -rz; }
      const tau = 2 * Math.atan2(rx * r0 + ry * r1 + rz * r2, rw) - (gl ? gl.tau[k] : 0);
      if (b & 3) { O.E = E; return O; } // the twist needs both ends glued
      E += 0.5 * kt * tau * tau;
      rot(q, i * 4, r0, r1, r2, rr, 0); rot(q, j * 4, r0, r1, r2, rr, 3);
      let t0 = rr[0] + rr[3], t1 = rr[1] + rr[4], t2 = rr[2] + rr[5]; const tl = Math.sqrt(t0 * t0 + t1 * t1 + t2 * t2); t0 /= tl; t1 /= tl; t2 /= tl;
      g[9] += kt * tau * t0; g[10] += kt * tau * t1; g[11] += kt * tau * t2; g[3] -= kt * tau * t0; g[4] -= kt * tau * t1; g[5] -= kt * tau * t2;
      ee[0] = t0; ee[1] = t1; ee[2] = t2;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) Ht[a * 3 + b] = kt * ee[a] * ee[b];
      put(H, 3, 3, Ht, 1); put(H, 9, 9, Ht, 1); put(H, 3, 9, Ht, -1); put(H, 9, 3, Ht, -1);
    }
    O.E = E;
    return O;
  }
  return { make: make, link: link, rot: rot, share: share, paper: paper, joins: joins, loose: loose, lies: lies, bare: bare, ACROSS: ACROSS, OTHER: OTHER, SPLIT: SPLIT, WEB: WEB, FREE: FREE, tack: tack, web: web, fold: fold };
})();
