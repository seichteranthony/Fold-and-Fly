// The air on the live structure, on the CPU in f64 (spec 6): the reference for the GPU's air kernels (particle/frame.wgsl's airA to airJ, build 131), as test/cpu_step.js is for the step.
// In the page for the accept test's air check. Not game code.
// Each slot, from the joints' places and speeds at its start: the body frame (the turn that carries the design closest to the joints, and the frame's rigid motion), each panel's
// normal from its own square's joints and its own speed as the frame bends, then build 94's air (proc/lattice.js) in the body frame. Each panel's force goes to its square's joints,
// at the point where the air applies it. Each stick's drag goes to its two joints, and each covering square's friction to its four. Each joint also gets its damping block
// (cpu_step.js's airE): the slope of its panels' normal force with their own normal speed, from the lattice's own solved form.
// Build 145 (Tony's call C at build 144): each body flies on its own lattice, and its panels fly in their body's own frame: build 94's air once a body, with every other panel out of the solve.
// Build 240: each panel has a place in the solved form (agr: 0 in the plane's own block, 1 and a body's least joint in the block of a body that broke off, NONE while it is out). It lifts while its four joints stand on that body. Each call lets the lowest CH panels leave that must, or, when none must, takes the lowest CH that
// wait to join (frame.wgsl's airQ to airY). The solve here is exact for the panels that are in. The page's lattice does the same by itself, so no job and no act belongs to it any more.
// Build 146: the flow between the bodies from their true places. Each body's solve takes the other bodies' normal wash at its collocation points from their circulations of the call before
// (agv, one round a call, as the GPU takes one a step), and each bound vortex's force takes the other bodies' flow from this call's circulations: build 94's horseshoes, placed by each body's frame.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.cpuAir = (function () {
  'use strict';
  const PHYS = FBF.PHYS, V3 = FBF.vec;
  function make(St, L) { // St: the live structure; L: its lattice (FBF.lattice.make)
    const n = St.n, N = L.N, m = L.model, P0 = new Float64Array(3 * n), self = new Float64Array(N), e = new Float64Array(N), col = new Float64Array(N), inv = new Float64Array(N * N), none = new Uint32Array(St.nS + St.nQ), whole = new Float64Array(St.nQ);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) P0[i * 3 + c] = St.pos[i * 4 + c];
    for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col); self[k] = col[k]; for (let i = 0; i < N; i++) inv[i * N + k] = col[i]; } // the solved form, and its diagonal: a panel's circulation for a unit of its own normal wash
    for (let s = 0; s < St.nQ; s++) whole[s] = FBF.energy.paper(St, none, St.nS + 2 * s) + FBF.energy.paper(St, none, St.nS + 2 * s + 1); // a square's two ties' shares when whole: 2, and 1 for a strip with its free edge
    // Build 136, lost paper: fill0 each panel's fill by design; agr and S: each panel's place in the solved form, and the form (build 240); want: the block that each belongs to now, or -1; change: what the last call changed
    return { bows: FBF.air.bowsOf(St, L), agv: new Float64Array(N), Gn: new Float64Array(N), Xc: new Float64Array(N), Xm: new Float64Array(3 * N), src: new Array(N).fill(null), Cw: new Float64Array(3 * N), Mw: new Float64Array(3 * N), // build 146
      agr: new Uint32Array(N), S: Float64Array.from(inv), cu: new Float64Array(N), cv: new Float64Array(N), want: new Float64Array(N), change: { kind: 0, at: [], to: [], wait: 0, cross: false }, stall0: Float32Array.from(m.panels.map((p) => p.alphaS)), stall: Float32Array.from(m.panels.map((p) => p.alphaS)), pfW: new Float64Array(3 * N), ckN: new Float64Array(N), wsN: new Float64Array(N), St: St, L: L, n: n, N: N, P0: P0, self: self, inv: inv, whole: whole, fill0: Float64Array.from(m.panels.map((p) => p.fill)), fillNow: new Float64Array(N), off: new Uint8Array(N), mp: new Float64Array(n), pc: null, pcn: [0, 0, 0], F: new Float64Array(19), f: new Float64Array(3 * n), c: new Float64Array(6 * n), nw: new Float64Array(3 * N), fio: { N: m.panels.map(() => [0, 0, 1]), V: new Float64Array(3 * N), pf: new Float64Array(3 * N) }, vb: [0, 0, 0], wb: [0, 0, 0], R: new Float64Array(9), cm: [0, 0, 0], vcm: [0, 0, 0], om: [0, 0, 0], air: null };
  }
  function held(A, O, s) { return O.brk ? (FBF.energy.paper(A.St, O.brk, A.St.nS + 2 * s) + FBF.energy.paper(A.St, O.brk, A.St.nS + 2 * s + 1)) / A.whole[s] : 1; } // the share of square s's tension field that is still glued, against its share when whole (frame.wgsl's paperOn)
  const NONE = 0xFFFFFFFF, CH = 4; // CH: the panels that the solved form takes or lets go in a call at the most (frame.wgsl's CH)
  function change(A, kind, k, g) { // build 240 (frame.wgsl's airX to airY, a panel at a time and in f64): panel k leaves the solved form (kind 1), or joins it in block g (2). With S the form, a the matrix's column of the new panel and r its row on the block: S gains (S a)(r S) / d, d = its own entry less r S a
    const N = A.N, S = A.S, M = A.L.model.A, agr = A.agr, P = [], u = A.cu, v = A.cv, own = kind === 1 ? agr[k] : g; for (let i = 0; i < N; i++) if (i !== k && agr[i] === own) P.push(i); const n = P.length;
    if (kind === 1) { const d = S[k * N + k]; for (const i of P) { const c = S[i * N + k] / d; if (c !== 0) for (const j of P) S[i * N + j] -= c * S[k * N + j]; } for (let i = 0; i < N; i++) { S[i * N + k] = 0; S[k * N + i] = 0; } agr[k] = NONE; return; }
    for (let a = 0; a < n; a++) { const i = P[a]; let p = 0, q = 0; for (let b = 0; b < n; b++) { const j = P[b]; p += S[i * N + j] * M[j * N + k]; q += M[k * N + j] * S[j * N + i]; } u[a] = p; v[a] = q; }
    let d = M[k * N + k]; for (let a = 0; a < n; a++) d -= M[k * N + P[a]] * u[a];
    for (let a = 0; a < n; a++) { const c = u[a] / d, o = P[a] * N; for (let b = 0; b < n; b++) S[o + P[b]] += c * v[b]; S[o + k] = -c; } for (let b = 0; b < n; b++) S[k * N + P[b]] = -v[b] / d; S[k * N + k] = 1 / d; agr[k] = g;
  }
  function home(A, La) { if (La) { A.agr.set(La.agr); FBF.air.solve(A.L, A.agr, A.S); } else { A.agr.fill(0); A.S.set(A.inv); } A.stall.set(A.stall0); A.change = { kind: 0, at: [], to: [], wait: 0, cross: false }; } // home: each panel's place in home's image (proc/air.js's solved), or every panel in the design's one block (the circulations stay, as the GPU's agv)
  function frameOf(A, O, body, wind) { // body's frame (the plane's up to build 144): the turn that carries the design closest to its joints, about its balance point, and its rigid motion
    const n = A.n, x = O.x, v = O.v, ms = O.m, lab = O.pc.lab, mp = A.mp, F = A.F, R = new Float64Array(9);
    for (let i = 0; i < n; i++) mp[i] = lab[i] === body ? ms[i] : 0;
    FBF.cpuStep.fit({ n: n, m: mp }, A.P0, x, F); for (let i = 0; i < 9; i++) R[i] = F[6 + i]; // world = R body, about the body's balance point. F[0..2]: the rest middle of its joints (the design's origin while the plane is whole)
    const toB = (a, b, d) => [R[0] * a + R[3] * b + R[6] * d, R[1] * a + R[4] * b + R[7] * d, R[2] * a + R[5] * b + R[8] * d], toW = (q) => [R[0] * q[0] + R[1] * q[1] + R[2] * q[2], R[3] * q[0] + R[4] * q[1] + R[5] * q[2], R[6] * q[0] + R[7] * q[1] + R[8] * q[2]];
    let M = 0, vx = 0, vy = 0, vz = 0; const cm = [F[3], F[4], F[5]];
    for (let i = 0; i < n; i++) { M += mp[i]; vx += mp[i] * v[i * 3]; vy += mp[i] * v[i * 3 + 1]; vz += mp[i] * v[i * 3 + 2]; } vx /= M; vy /= M; vz /= M;
    const I = [0, 0, 0, 0, 0, 0, 0, 0, 0], Lm = [0, 0, 0]; // the rigid motion: the balance point's velocity, and the spin that carries the angular momentum
    for (let i = 0; i < n; i++) { const rx = x[i * 3] - cm[0], ry = x[i * 3 + 1] - cm[1], rz = x[i * 3 + 2] - cm[2], ux = v[i * 3] - vx, uy = v[i * 3 + 1] - vy, uz = v[i * 3 + 2] - vz, mi = mp[i];
      I[0] += mi * (ry * ry + rz * rz); I[4] += mi * (rx * rx + rz * rz); I[8] += mi * (rx * rx + ry * ry); I[1] -= mi * rx * ry; I[2] -= mi * rx * rz; I[5] -= mi * ry * rz;
      Lm[0] += mi * (ry * uz - rz * uy); Lm[1] += mi * (rz * ux - rx * uz); Lm[2] += mi * (rx * uy - ry * ux); }
    I[3] = I[1]; I[6] = I[2]; I[7] = I[5]; const om = V3.mv(V3.inv3(I), Lm), vc = toB(vx, vy, vz), wb = toB(om[0], om[1], om[2]), windB = toB(wind[0], wind[1], wind[2]), pcn = [F[0], F[1], F[2]];
    const vb = [vc[0] - (wb[1] * pcn[2] - wb[2] * pcn[1]), vc[1] - (wb[2] * pcn[0] - wb[0] * pcn[2]), vc[2] - (wb[0] * pcn[1] - wb[1] * pcn[0])]; // the velocity of the design's own origin: a body point r moves at vc + wb x (r - pcn) (build 137)
    return { R: R, cm: cm, vcm: [vx, vy, vz], om: om, vb: vb, wb: wb, windB: windB, pcn: pcn, M: M, toB: toB, toW: toW };
  }
  const NEAR = 0.1, REST = 1e-4, SIDE = 0.05, SPIN = 1e-5; // homes: how fast a joint's weight falls with its way in the design from a part's inner edge (m), the share of a joint of the part that is no edge, the share of a joint of the plane that has no stick to a part, and the joints' own turns against their places (m^2): they fix the turn of a part of one or two joints
  function homes(A, O, pl, reel) { // build 239 (particle/frame.wgsl's haulW and haulF; Tony, 2026-12-25, 12:59: "It should come by adjusting the inner edge pont and smoothing the damage out the end ... each segment pulls the outer in without breaking"): while the float carries the plane, how each part that is not the plane's own goes home: the speed of its inner edge's
    // middle and its turn, over the plane's own motion. A part's inner edge is its joints with a stick to the plane, or if it has none those with a stick to another part, or all of it. It goes to its place beside the plane's own joints there, as they stand now, so a bend elsewhere on the plane does not move the goal. The part moves
    // as one, so nothing in it bends, whatever hangs on it. reel[0]: how it slows near its place (1/s), reel[1] its fastest turn (rad/s), reel[2] its most speed (m/s)
    const St = A.St, n = A.n, P0 = St.pos, x = O.x, lab = O.pc.lab, main = O.pc.main, H = new Map(), ed = A.he || (A.he = new Uint8Array(n)), CS = FBF.cpuStep;
    let any = false; for (let i = 0; i < n; i++) if (!O.gone[i] && lab[i] !== main) { any = true; break; } if (!any) return H;
    ed.fill(0); for (let k = 0; k < St.nS; k++) if (!(O.brk[k] & 64)) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (lab[i] === lab[j]) continue; const b = lab[i] === main || lab[j] === main ? 1 : 2; ed[i] |= b; ed[j] |= b; } // 1: a stick between it and the plane, 2: one to another part. Each stick that stands counts, not the free ones alone: once her webs hold a segment, or she glued its first stick, the pieces' search takes some steps to join it to the plane. With no edge there the haul turned it away from its place meanwhile, by up to 1.6 mm a step, and the glue broke
    const Q = new Float64Array(9), C = new Float64Array(9), F = new Float64Array(16), M = new Float64Array(16), S = new Float64Array(16), mid = [0, 0, 0];
    const add = (S, i, w) => { const m = w * O.m[i], p = i * 4, o = i * 3; S[0] += m; for (let r = 0; r < 3; r++) { const a = x[o + r]; S[1 + r] += m * P0[p + r]; S[4 + r] += m * a; for (let c = 0; c < 3; c++) S[7 + r * 3 + c] += m * a * P0[p + c]; } CS.qToM(O.q, p, Q, 0); for (let e = 0; e < 9; e++) S[7 + e] += m * SPIN * Q[e]; }; // the sums of the best fit from the design to now: the weight, both middles, and the products of the places, with the joint's own turn
    const fit = (S, F) => { for (let e = 1; e < 7; e++) F[e - 1] = S[e] / S[0]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = S[7 + r * 3 + c] - S[4 + r] * S[1 + c] / S[0]; CS.bestTurn(C, F, 6); }; // F: the middle in the design, the middle now, the turn
    for (let L = 0; L < n; L++) { if (lab[L] !== L || L === main || O.gone[L]) continue; let b = 0; for (let i = 0; i < n; i++) if (lab[i] === L) b |= ed[i]; const E = b & 1 ? 1 : b; let mt = 0; mid[0] = 0; mid[1] = 0; mid[2] = 0;
      for (let i = 0; i < n; i++) if (lab[i] === L && (E === 0 || (ed[i] & E))) { mt += O.m[i]; for (let c = 0; c < 3; c++) mid[c] += O.m[i] * P0[i * 4 + c]; } for (let c = 0; c < 3; c++) mid[c] /= mt; // the middle of its inner edge, in the design
      F.fill(0); M.fill(0); S.fill(0); const T = new Float64Array(16); for (let i = 0; i < n; i++) { const own = lab[i] === L; if (!own && (lab[i] !== main || O.gone[i])) continue; let d = 0; for (let c = 0; c < 3; c++) d += (P0[i * 4 + c] - mid[c]) ** 2; let t = 1 / (1 + d / (NEAR * NEAR)); t *= t; t *= t; if (own) add(S, i, E === 0 || (ed[i] & E) ? 1 : REST * t); else add(T, i, ed[i] ? t : SIDE * t); }
      fit(S, F); fit(T, M); const q = F.subarray(6, 10), qm = M.subarray(6, 10); CS.qToM(M, 6, Q, 0);
      const d = [0, 1, 2].map((r) => { let g = M[3 + r]; for (let c = 0; c < 3; c++) g += Q[r * 3 + c] * (F[c] - M[c]); return g - F[3 + r]; }), l = Math.hypot(d[0], d[1], d[2]), k = reel[0] / (1 + reel[0] * l / reel[2]); // d: the inner edge's way to its place
      const dq = [qm[3] * -q[0] + q[3] * qm[0] - (qm[1] * q[2] - qm[2] * q[1]), qm[3] * -q[1] + q[3] * qm[1] - (qm[2] * q[0] - qm[0] * q[2]), qm[3] * -q[2] + q[3] * qm[2] - (qm[0] * q[1] - qm[1] * q[0]), qm[3] * q[3] + qm[0] * q[0] + qm[1] * q[1] + qm[2] * q[2]]; if (dq[3] < 0) for (let t = 0; t < 4; t++) dq[t] = -dq[t];
      const sn = Math.hypot(dq[0], dq[1], dq[2]), an = 2 * Math.atan2(sn, dq[3]), rt = Math.min(reel[0] * an, reel[1]) / Math.max(sn, 1e-12); H.set(L, { q: Array.from(qm), c: [F[3], F[4], F[5]], v: d.map((e) => k * e), w: [rt * dq[0], rt * dq[1], rt * dq[2]] }); }
    return H;
  }
  function forces(A, O, wind, pull, dif, lift, web, reel, holds) { // wind: the air's velocity in the world. pull (build 156): each prop's pull (N), or none; build 215: or a list, that pull and then for each entry of the props' table what its engine pulls past it (the step's words 19 and 72 to 79). dif (build 167): the trim's differential of the props' pull (the step's word 40), or none. lift (build 213): the float's 12 words of the step's input (words 44 to 55), or none. web (build 214): the crane's string, 16 words (56 to 71), or none. reel (build 218): the spider's webs, 4 words (80 to 83), or none. Fills A.f (each joint's force, N) and A.c (each joint's damping block, N s/m)
    const St = A.St, L = A.L, m = L.model, n = A.n, N = A.N, x = O.x, v = O.v, f = A.f, c = A.c, rho = PHYS.air.rho, nu = PHYS.air.nu, fio = A.fio, agr = A.agr;
    const pc = O.pc; A.pc = pc; // the pieces as the step reads them (build 137, and test/cpu_step.js's searchStep from build 138): the plane is the piece with the most mass
    for (let k = 0; k < N; k++) { // each panel's fill in this slot (build 136), and the block of the solved form that it belongs to now: that of the body on which its four joints stand, while it has paper. It lifts while it is in that block (builds 137 and 145). Any other flies as a flat plate
      A.fillNow[k] = A.fill0[k] * held(A, O, L.sq[k]) * FBF.weigh.lift(St, L.sq[k]); const j0 = L.host[k * 4], p = pc.lab[j0], g = p === pc.main ? 0 : p + 1; let one = !(O.gone && O.gone[j0]); for (let e = 1; e < 4; e++) if (pc.lab[L.host[k * 4 + e]] !== p) one = false;
      A.off[k] = one && agr[k] === g ? 0 : 1; A.want[k] = one && A.fillNow[k] > 0 ? g : -1;
    }
    { const by = new Map(); A.stall.set(A.stall0); for (let k = 0; k < N; k++) if (agr[k] !== NONE) { if (!by.has(agr[k])) by.set(agr[k], []); by.get(agr[k]).push(k); } for (const P of by.values()) FBF.air.onsets(L, P, A.stall); } // each body's own stall onset, from the panels that are in at the call's start (airM)
    let lv = 0, jn = 0, cross = false; const ch = A.change = { kind: 0, at: [], to: [], wait: 0, cross: false }; // build 240: what changes the solved form in this call (airQ), and the panels that are in it with no flow of their own (wait)
    for (let k = 0; k < N; k++) if (agr[k] === NONE) { if (A.want[k] >= 0) jn++; } else if (agr[k] !== A.want[k]) lv++; else if (agr[k] !== 0) cross = true; ch.wait = lv + jn; ch.cross = cross; ch.kind = lv ? 1 : jn ? 2 : 0;
    for (let k = 0; k < N && ch.kind && ch.at.length < CH; k++) if (ch.kind === 1 ? agr[k] !== NONE && agr[k] !== A.want[k] : agr[k] === NONE && A.want[k] >= 0) { ch.at.push(k); ch.to.push(A.want[k]); }
    for (const k of ch.at) change(A, ch.kind, k, A.want[k]);
    const wait = []; for (let k = 0; k < N; k++) if (agr[k] !== NONE && (A.off[k] || A.fillNow[k] === 0)) wait.push(k);
    const pl = frameOf(A, O, pc.main, wind); // the plane's frame: the summary's, and the one that the GPU's flat plates use
    A.R.set(pl.R); A.cm[0] = pl.cm[0]; A.cm[1] = pl.cm[1]; A.cm[2] = pl.cm[2]; A.vcm[0] = pl.vcm[0]; A.vcm[1] = pl.vcm[1]; A.vcm[2] = pl.vcm[2]; A.om[0] = pl.om[0]; A.om[1] = pl.om[1]; A.om[2] = pl.om[2];
    A.vb = pl.vb; A.wb = pl.wb; A.pcn = pl.pcn; A.M = pl.M; A.air = null;
    for (let k = 0; k < N; k++) { // each panel's square's normal now, in the world
      const h0 = L.host[k * 4], h1 = L.host[k * 4 + 1], h2 = L.host[k * 4 + 2], h3 = L.host[k * 4 + 3], ax = x[h2 * 3] - x[h0 * 3], ay = x[h2 * 3 + 1] - x[h0 * 3 + 1], az = x[h2 * 3 + 2] - x[h0 * 3 + 2], bx = x[h3 * 3] - x[h1 * 3], by = x[h3 * 3 + 1] - x[h1 * 3 + 1], bz = x[h3 * 3 + 2] - x[h1 * 3 + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = L.side[k] / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= nl; ny *= nl; nz *= nl;
      A.nw[k * 3] = nx; A.nw[k * 3 + 1] = ny; A.nw[k * 3 + 2] = nz;
    }
    const groups = []; for (let k = 0; k < N; k++) if (!A.off[k] && agr[k] !== NONE && groups.indexOf(agr[k]) < 0) groups.push(agr[k]); groups.sort((a, b) => a - b);
    const frames = new Map(); for (const g of groups) { const body = g === 0 ? pc.main : g - 1; frames.set(g, body === pc.main ? pl : frameOf(A, O, body, wind)); }
    if (O.vane) for (let k = 0; k < N; k++) { m.panels[k].bow = 0; m.panels[k].rub = FBF.loot.rubOf(O.vane[L.sq[k]]); /* build 358 */ const d = A.off[k] || agr[k] === NONE || !FBF.air.feather(O.vane, L.sq[k]) ? 0 : A.bows[k]; if (d === 0) continue; m.panels[k].bow = d; const y = frames.get(agr[k]).toW([0, d, 0]), i = k * 3, a = A.nw[i] - y[0], b = A.nw[i + 1] - y[1], c = A.nw[i + 2] - y[2], q = 1 / Math.sqrt(a * a + b * b + c * c); A.nw[i] = a * q; A.nw[i + 1] = b * q; A.nw[i + 2] = c * q; } // build 341: a wing's feathers are arched (proc/air.js's bow): their panels' normals lean along their body's chord
    A.Xc.fill(0); A.Xm.fill(0); fio.Xc = cross ? A.Xc : null; fio.Xm = null; A.pfW.fill(0); A.ckN.fill(0); A.wsN.fill(0); // build 146: cross, a body other than the plane has a panel that lifts
    if (cross) { // each lifting panel's horseshoe in the world, by its body's frame, and its collocation point's normal wash from the other bodies' circulations of the call before
      for (let k = 0; k < N; k++) {
        A.src[k] = null; if (A.off[k] || agr[k] === NONE) continue;
        const p = m.panels[k], fr = frames.get(agr[k]), wpt = (r) => { const q = fr.toW([r[0] - fr.pcn[0], r[1] - fr.pcn[1], r[2] - fr.pcn[2]]); return [fr.cm[0] + q[0], fr.cm[1] + q[1], fr.cm[2] + q[2]]; };
        const cw = wpt(p.C), mw = wpt(p.M); for (let c3 = 0; c3 < 3; c3++) { A.Cw[k * 3 + c3] = cw[c3]; A.Mw[k * 3 + c3] = mw[c3]; }
        A.src[k] = { Qa: wpt(p.Qa), Qb: wpt(p.Qb), wake: null, wakeA: fr.toW(p.wakeA || p.wake), wakeB: fr.toW(p.wakeB || p.wake), chord: p.chord, shareA: p.shareA, shareB: p.shareB, legCore2: p.legCore2, surf: p.surf };
      }
      const t = [0, 0, 0];
      for (let i = 0; i < N; i++) {
        if (A.off[i] || agr[i] === NONE) continue;
        let vx = 0, vy = 0, vz = 0; const P = [A.Cw[i * 3], A.Cw[i * 3 + 1], A.Cw[i * 3 + 2]], si = m.panels[i].surf;
        for (let j = 0; j < N; j++) { const q = A.src[j]; if (!q || agr[j] === agr[i] || A.agv[j] === 0) continue; FBF.lattice.horseshoe(P, q, t, q.surf !== si ? q.legCore2 : 0, si); vx += A.agv[j] * t[0]; vy += A.agv[j] * t[1]; vz += A.agv[j] * t[2]; }
        A.Xc[i] = vx * A.nw[i * 3] + vy * A.nw[i * 3 + 1] + vz * A.nw[i * 3 + 2];
      }
    }
    const groupAir = (g) => { // the group's own lattice in its body's own frame, the other panels out of the solve
      const fr = frames.get(g), cm = fr.cm, vx = fr.vcm[0], vy = fr.vcm[1], vz = fr.vcm[2], om = fr.om, live = [];
      for (let k = 0; k < N; k++) if (agr[k] === g) live.push(k);
      for (let k = 0; k < N; k++) { // each panel's normal and its own speed past this frame's rigid motion, in this frame
        const nb = fr.toB(A.nw[k * 3], A.nw[k * 3 + 1], A.nw[k * 3 + 2]), Nk = fio.N[k]; Nk[0] = nb[0]; Nk[1] = nb[1]; Nk[2] = nb[2];
        let fx = 0, fy = 0, fz = 0;
        for (let e = 0; e < 4; e++) { const j = L.host[k * 4 + e], w = L.w[k * 12 + 8 + e], rx = x[j * 3] - cm[0], ry = x[j * 3 + 1] - cm[1], rz = x[j * 3 + 2] - cm[2]; fx += w * (v[j * 3] - vx - (om[1] * rz - om[2] * ry)); fy += w * (v[j * 3 + 1] - vy - (om[2] * rx - om[0] * rz)); fz += w * (v[j * 3 + 2] - vz - (om[0] * ry - om[1] * rx)); }
        const fb = fr.toB(fx, fy, fz); fio.V[k * 3] = fb[0]; fio.V[k * 3 + 1] = fb[1]; fio.V[k * 3 + 2] = fb[2];
      }
      for (let k = 0; k < N; k++) { m.panels[k].fill = agr[k] === g && !A.off[k] ? A.fillNow[k] : 0; m.panels[k].alphaS = A.stall[k]; } // (build 205: each body's own stall onset)
      const pend = wait.filter((k) => agr[k] === g); m.lc = { on: live, S: A.S }; m.pend = pend.length ? pend : null;
      fio.pf.fill(0); const air = FBF.lattice.aero(m, fr.vb, fr.wb, fr.windB, null, null, fio); // (a panel with no paper takes no force there, so what a call before left in its place must go)
      m.lc = null; m.pend = null; // the lattice's model as the design made it again: the page's own tables share it
      return air;
    };
    if (cross) { // the circulations first (one call a body), then each bound vortex's flow from the other bodies' washing circulations of this call (the GPU's airV)
      for (const g of groups) { groupAir(g); for (let k = 0; k < N; k++) if (agr[k] === g && !A.off[k]) { A.Gn[k] = m.G[k]; A.wsN[k] = m.ws[k]; } }
      const t = [0, 0, 0];
      for (let i = 0; i < N; i++) {
        if (A.off[i] || agr[i] === NONE) continue;
        let wx = 0, wy = 0, wz = 0; const P = [A.Mw[i * 3], A.Mw[i * 3 + 1], A.Mw[i * 3 + 2]], si = m.panels[i].surf;
        for (let j = 0; j < N; j++) { const q = A.src[j]; if (!q || agr[j] === agr[i]) continue; const gw = A.Gn[j] * A.wsN[j] * A.fillNow[j]; if (gw === 0) continue; FBF.lattice.horseshoe(P, q, t, q.surf !== si ? q.legCore2 : 0, si); wx += gw * t[0]; wy += gw * t[1]; wz += gw * t[2]; }
        const wb = frames.get(agr[i]).toB(wx, wy, wz); A.Xm[i * 3] = wb[0]; A.Xm[i * 3 + 1] = wb[1]; A.Xm[i * 3 + 2] = wb[2];
      }
      fio.Xm = A.Xm;
    }
    A.agv.fill(0);
    for (const g of groups) { // build 145: each group that lifts, on its own lattice in its body's own frame (build 146: with the other bodies' flow)
      const fr = frames.get(g), air = groupAir(g); if (fr === pl) A.air = air;
      for (let k = 0; k < N; k++) { // the group's panels' forces in the world, and their damping: the slope of the normal force with the panel's own normal speed. Attached: rho u l times the
        // solved form's own diagonal. Stalled: the flat plate's, cn90 rho A |u| (1 + sin^2 a) / 2
        if (A.off[k] || agr[k] !== g) continue;
        A.agv[k] = m.G[k]; // for the next call's flow between the bodies (the GPU's agv)
        const p = m.panels[k], ws = m.ws[k], Fw = fr.toW([fio.pf[k * 3], fio.pf[k * 3 + 1], fio.pf[k * 3 + 2]]), wb = fr.wb, vb = fr.vb, windB = fr.windB;
        const ub = [windB[0] - (vb[0] + wb[1] * p.Pc[2] - wb[2] * p.Pc[1]) - fio.V[k * 3], windB[1] - (vb[1] + wb[2] * p.Pc[0] - wb[0] * p.Pc[2]) - fio.V[k * 3 + 1], windB[2] - (vb[2] + wb[0] * p.Pc[1] - wb[1] * p.Pc[0]) - fio.V[k * 3 + 2]], Nk = fio.N[k];
        const un = ub[0] * Nk[0] + ub[1] * Nk[1] + ub[2] * Nk[2], sp = Math.hypot(ub[0], ub[1], ub[2]), ut = Math.sqrt(Math.max(0, sp * sp - un * un));
        A.ckN[k] = A.fillNow[k] * (ws * rho * ut * V3.len(p.l) * Math.max(0, A.S[k * N + k]) + (1 - ws) * 0.5 * PHYS.plate.cn90 * rho * p.area * sp * (1 + (sp > 1e-9 ? un * un / (sp * sp) : 0)));
        A.pfW[k * 3] = Fw[0]; A.pfW[k * 3 + 1] = Fw[1]; A.pfW[k * 3 + 2] = Fw[2]; A.wsN[k] = ws;
      }
    }
    fio.Xc = null; fio.Xm = null;
    f.fill(0); c.fill(0);
    for (let k = 0; k < N; k++) { // a panel's force to its square's joints, at the point where the air applies it: between its middle (stalled) and its bound vortex's middle (attached)
      if (A.off[k]) { // a panel that does not lift flies on its own (build 137): its square is a flat plate in the air past its own speed at its control point, with its friction
        const p = m.panels[k], sh = A.fillNow[k], nx = A.nw[k * 3], ny = A.nw[k * 3 + 1], nz = A.nw[k * 3 + 2]; let ux = wind[0], uy = wind[1], uz = wind[2];
        for (let e = 0; e < 4; e++) { const j = L.host[k * 4 + e], w = L.w[k * 12 + 8 + e]; ux -= w * v[j * 3]; uy -= w * v[j * 3 + 1]; uz -= w * v[j * 3 + 2]; }
        const un = ux * nx + uy * ny + uz * nz, tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz, ut = Math.hypot(tx, ty, tz), sp = Math.hypot(ux, uy, uz), q = 0.5 * rho * (un * un + ut * ut);
        const pl2 = PHYS.plate.cn90 * q * p.area * (un / Math.max(Math.sqrt(un * un + ut * ut), 1e-20)), ff = 1.328 / Math.sqrt(Math.max(ut * p.chord / nu, 100)) * rho * ut * p.area;
        const Fx = sh * (nx * pl2 + ff * tx), Fy = sh * (ny * pl2 + ff * ty), Fz = sh * (nz * pl2 + ff * tz), ck = sh * 0.5 * PHYS.plate.cn90 * rho * p.area * sp * (1 + (sp > 1e-9 ? un * un / (sp * sp) : 0));
        for (let e = 0; e < 4; e++) { const j = L.host[k * 4 + e], wc = L.w[k * 12 + 8 + e], o = j * 6, cw = ck * wc; f[j * 3] += wc * Fx; f[j * 3 + 1] += wc * Fy; f[j * 3 + 2] += wc * Fz;
          c[o] += cw * nx * nx; c[o + 1] += cw * nx * ny; c[o + 2] += cw * nx * nz; c[o + 3] += cw * ny * ny; c[o + 4] += cw * ny * nz; c[o + 5] += cw * nz * nz; }
        continue;
      }
      const ws = A.wsN[k], ck = A.ckN[k], nx = A.nw[k * 3], ny = A.nw[k * 3 + 1], nz = A.nw[k * 3 + 2];
      for (let e = 0; e < 4; e++) {
        const j = L.host[k * 4 + e], wc = L.w[k * 12 + 8 + e], wa = wc + ws * (L.w[k * 12 + 4 + e] - wc), o = j * 6, cw = ck * wc;
        f[j * 3] += wa * A.pfW[k * 3]; f[j * 3 + 1] += wa * A.pfW[k * 3 + 1]; f[j * 3 + 2] += wa * A.pfW[k * 3 + 2];
        c[o] += cw * nx * nx; c[o + 1] += cw * nx * ny; c[o + 2] += cw * nx * nz; c[o + 3] += cw * ny * ny; c[o + 4] += cw * ny * nz; c[o + 5] += cw * nz * nz;
      }
    }
    const onS = A.onS || (A.onS = FBF.air.pack(St, m)); for (let k = 0; k < St.nS; k++) { // each stick's drag across its length, at its middle (build 94's); a snapped or severed stick has none
      if (O.brk && (O.brk[k] & 36)) continue;
      const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], st = m.sticks[St.from[k]]; let dx = x[j * 3] - x[i * 3], dy = x[j * 3 + 1] - x[i * 3 + 1], dz = x[j * 3 + 2] - x[i * 3 + 2]; const dl = Math.sqrt(dx * dx + dy * dy + dz * dz); dx /= dl; dy /= dl; dz /= dl;
      const ux = wind[0] - 0.5 * (v[i * 3] + v[j * 3]), uy = wind[1] - 0.5 * (v[i * 3 + 1] + v[j * 3 + 1]), uz = wind[2] - 0.5 * (v[i * 3 + 2] + v[j * 3 + 2]), ua = ux * dx + uy * dy + uz * dz, px = ux - ua * dx, py = uy - ua * dy, pz = uz - ua * dz, kk = 0.25 * rho * st.cd * (O.brk ? FBF.air.exposed(St, onS[k], O.brk, O.vane) : 1) * st.w * st.L * Math.sqrt(px * px + py * py + pz * pz); // (build 222: a stick whose paper is gone is bare)
      f[i * 3] += kk * px; f[i * 3 + 1] += kk * py; f[i * 3 + 2] += kk * pz; f[j * 3] += kk * px; f[j * 3 + 1] += kk * py; f[j * 3 + 2] += kk * pz;
    }
    FBF.weigh.windy(St, (j, a) => { const ux = wind[0] - v[j * 3], uy = wind[1] - v[j * 3 + 1], uz = wind[2] - v[j * 3 + 2], kk = a * rho * Math.sqrt(ux * ux + uy * uy + uz * uz); f[j * 3] += kk * ux; f[j * 3 + 1] += kk * uy; f[j * 3 + 2] += kk * uz; }); // what flies on a thread from the plane (a hawk kite: proc/weigh.js's windy)
    for (let t = 0; t < L.coverSq.length; t++) { // covering paper on a truss: skin friction along it, no lift (build 94's), a quarter to each corner
      const s = L.coverSq[t]; if (s < 0) continue;
      const cv = m.cover[t], j0 = St.sq[s * 8], j1 = St.sq[s * 8 + 1], j2 = St.sq[s * 8 + 2], j3 = St.sq[s * 8 + 3], ax = x[j2 * 3] - x[j0 * 3], ay = x[j2 * 3 + 1] - x[j0 * 3 + 1], az = x[j2 * 3 + 2] - x[j0 * 3 + 2], bx = x[j3 * 3] - x[j1 * 3], by = x[j3 * 3 + 1] - x[j1 * 3 + 1], bz = x[j3 * 3 + 2] - x[j1 * 3 + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= nl; ny *= nl; nz *= nl;
      const ux = wind[0] - 0.25 * (v[j0 * 3] + v[j1 * 3] + v[j2 * 3] + v[j3 * 3]), uy = wind[1] - 0.25 * (v[j0 * 3 + 1] + v[j1 * 3 + 1] + v[j2 * 3 + 1] + v[j3 * 3 + 1]), uz = wind[2] - 0.25 * (v[j0 * 3 + 2] + v[j1 * 3 + 2] + v[j2 * 3 + 2] + v[j3 * 3 + 2]);
      const un = ux * nx + uy * ny + uz * nz, tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz, ut = Math.sqrt(tx * tx + ty * ty + tz * tz), kk = (O.vane ? FBF.loot.rubOf(O.vane[s]) : 1) * 0.125 * rho * ut * cv.area * 1.328 / Math.sqrt(Math.max(ut * cv.chord / nu, 100));
      const hs = held(A, O, s); // the square's paper that still holds: lost paper has no friction (build 136)
      for (const j of [j0, j1, j2, j3]) { f[j * 3] += hs * kk * tx; f[j * 3 + 1] += hs * kk * ty; f[j * 3 + 2] += hs * kk * tz; }
    }
    for (let k = 0; k < N; k++) { m.panels[k].fill = A.fill0[k]; m.panels[k].alphaS = A.stall0[k]; m.panels[k].bow = 0; m.panels[k].rub = 1; }
    if (pull) { const spar = St.props.map((fr, t) => !St.keels[t].some((k) => (O.brk[k] & 64) !== 0)), on = spar.map((q, t) => q && !(St.propTwin[t] >= 0 && spar[St.propTwin[t]])); let lo = Infinity, hi = -Infinity; St.props.forEach((fr, t) => { if (on[t] && fr.length) { const x = Math.fround(St.propX[t]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }); // build 166: a prop pulls once its band spar is built (proc/grown.js's pulls, frame.wgsl's spared). Build 167: the places of the props that pull, as the GPU reads them (f32)
      const all = typeof pull === 'number' ? pull : pull[0]; let en = 0; // en: the entry of the props' table (proc/air.js: a joint of a prop each)
      for (const [t, fr] of St.props.entries()) { if (!on[t]) { en += fr.length; continue; } const sh = FBF.grown.share(Math.fround(St.propX[t]), lo, hi, dif || 0); // build 167: each prop's share of the pull (proc/grown.js's share, frame.wgsl's share)
        for (const j of fr) { const pt = (all + (typeof pull === 'number' || en > 7 ? 0 : pull[1 + en])) * sh; en++; // build 156 (particle/frame.wgsl's airJ): each prop pulls its joint along the joint's own nose direction, the design's +y turned by the joint's turn
          const q = O.q, o = j * 4, qa = q[o], qb = q[o + 1], qc = q[o + 2], qw = q[o + 3], tx = -2 * qc, tz = 2 * qa; // t = 2 q x (0, 1, 0)
          f[j * 3] += pt * (qw * tx + qb * tz); f[j * 3 + 1] += pt * (1 + qc * tx - qa * tz); f[j * 3 + 2] += pt * (qw * tz - qb * tx);
        } } }
    A.homes = null; if (lift && lift[3] !== 0) { // build 213 (particle/frame.wgsl's airL): the float. Each joint of the plane takes its own mass times one field: gravity's opposite, and the push and the turn that bring the plane's frame to its goal
      const s = Math.abs(lift[3]), free = lift[3] < 0, qg = lift.subarray ? lift.subarray(4, 8) : lift.slice(4, 8), rot = (q, r) => { const tx = 2 * (q[1] * r[2] - q[2] * r[1]), ty = 2 * (q[2] * r[0] - q[0] * r[2]), tz = 2 * (q[0] * r[1] - q[1] * r[0]); return [r[0] + q[3] * tx + (q[1] * tz - q[2] * ty), r[1] + q[3] * ty + (q[2] * tx - q[0] * tz), r[2] + q[3] * tz + (q[0] * ty - q[1] * tx)]; };
      const w = rot(qg, pl.pcn), e = [lift[0] + w[0] - pl.cm[0], lift[1] + w[1] - pl.cm[1], lift[2] + w[2] - pl.cm[2]]; if (free) { e[0] = 0; e[1] = 0; }
      const le = Math.hypot(e[0], e[1], e[2]), kv = lift[10] * le > lift[8] ? lift[8] / le : lift[10], a = [0, 1, 2].map((t) => (free && t < 2 ? 0 : lift[11] * (kv * e[t] - pl.vcm[t]))), qb = FBF.cpuAir.quatOf(pl.R);
      const dq = [qg[3] * -qb[0] + qb[3] * qg[0] - (qg[1] * qb[2] - qg[2] * qb[1]), qg[3] * -qb[1] + qb[3] * qg[1] - (qg[2] * qb[0] - qg[0] * qb[2]), qg[3] * -qb[2] + qb[3] * qg[2] - (qg[0] * qb[1] - qg[1] * qb[0]), qg[3] * qb[3] + qg[0] * qb[0] + qg[1] * qb[1] + qg[2] * qb[2]]; if (dq[3] < 0) for (let t = 0; t < 4; t++) dq[t] = -dq[t];
      const sn = Math.hypot(dq[0], dq[1], dq[2]), an = 2 * Math.atan2(sn, dq[3]), rt = Math.min(lift[10] * an, lift[9]) / Math.max(sn, 1e-12), al = [0, 1, 2].map((t) => lift[11] * (rt * dq[t] - pl.om[t])); if (free) al[2] = 0;
      const webs = reel && reel[0] > 0 && !free, om = pl.om, H = webs ? homes(A, O, pl, reel) : null; A.homes = H; // build 218 (airL): the spider's webs haul what broke off to its place in the plane, and it hangs on them with its weight. Build 239: each such part goes home as one (homes), so each of its joints takes its own mass times the way to that motion
      for (let i = 0; i < n; i++) { const on = pc.lab[i] === pc.main, h = webs && !O.gone[i] && !on ? H.get(pc.lab[i]) : null; if (!on && !h) continue; const rx = x[i * 3] - pl.cm[0], ry = x[i * 3 + 1] - pl.cm[1], rz = x[i * 3 + 2] - pl.cm[2], m1 = s * O.m[i];
        if (on) { f[i * 3] += m1 * (a[0] + al[1] * rz - al[2] * ry); f[i * 3 + 1] += m1 * (a[1] + al[2] * rx - al[0] * rz); f[i * 3 + 2] += m1 * (a[2] + al[0] * ry - al[1] * rx + PHYS.g); continue; }
        const dx = x[i * 3] - h.c[0], dy = x[i * 3 + 1] - h.c[1], dz = x[i * 3 + 2] - h.c[2], w = h.w, m2 = m1 * reel[3];
        f[i * 3] += m2 * (h.v[0] + w[1] * dz - w[2] * dy + pl.vcm[0] + om[1] * rz - om[2] * ry - v[i * 3]); f[i * 3 + 1] += m2 * (h.v[1] + w[2] * dx - w[0] * dz + pl.vcm[1] + om[2] * rx - om[0] * rz - v[i * 3 + 1]); f[i * 3 + 2] += m1 * PHYS.g + m2 * (h.v[2] + w[0] * dy - w[1] * dx + pl.vcm[2] + om[0] * ry - om[1] * rx - v[i * 3 + 2]); } }
    if (web && web[12] > 0) { // build 214 (particle/frame.wgsl's webJ): the crane's string, 16 words (LAYOUT.step's 56 to 71), from its tip to each joint of the plane within its reach on the plane, by its share. It pulls, and it never pushes
      const R = pl.R, d = [web[8] - pl.pcn[0], web[9] - pl.pcn[1], web[10] - pl.pcn[2]], r = [0, 1, 2].map((t) => R[t * 3] * d[0] + R[t * 3 + 1] * d[1] + R[t * 3 + 2] * d[2]), u = [0, 1, 2].map((t) => web[t] - pl.cm[t] - r[t]), l = Math.max(Math.hypot(u[0], u[1], u[2]), 1e-6), w = pl.om;
      const vl = -((pl.vcm[0] + w[1] * r[2] - w[2] * r[1]) * u[0] + (pl.vcm[1] + w[2] * r[0] - w[0] * r[2]) * u[1] + (pl.vcm[2] + w[0] * r[1] - w[1] * r[0]) * u[2]) / l, T = Math.max(0, Math.min(web[12], web[3] + web[7] * vl)); A.webT = T; A.webL = l; // vl: how fast the string gets longer
      for (let i = 0; i < n; i++) { if (pc.lab[i] !== pc.main) continue; const P0 = St.pos, x0 = P0[i * 4] - web[4], y0 = P0[i * 4 + 1] - web[5], z0 = P0[i * 4 + 2] - web[6], q = 1 - (x0 * x0 + y0 * y0 + z0 * z0) * web[13]; if (!(q > 0)) continue; const t = T * q * q * web[11] / l; f[i * 3] += t * u[0]; f[i * 3 + 1] += t * u[1]; f[i * 3 + 2] += t * u[2]; } }
    if (holds) for (let h = 0; h < 2; h++) { const p = holds[8 * h]; if (!(p > 0.5)) continue; const k = Math.round(p) - 1, t = holds[8 * h + 1], put = (j, w) => { for (let c = 0; c < 3; c++) f[j * 3 + c] += w * holds[8 * h + 4 + c]; }; // build 237 (particle/frame.wgsl's gripJ, holdShare): the birds' holds, the step's words 92 to 107: each load goes into its part's joints through the glue that still holds
      if (k < St.nS) { const m = O.brk[k]; if (m & 100) continue; const a = !(m & 1), b = !(m & 2); if (a) put(St.lnk[k * 4], b ? 1 - t : 1); if (b) put(St.lnk[k * 4 + 1], a ? t : 1); continue; }
      const s = k - St.nS, g = Math.round(t) & 3, on = [0, 1, 2, 3].filter((e) => { const q = St.sq[s * 8 + 4 + e]; return q !== 0xFFFFFFFF && ((O.brk[k] >> e) & 1) === 0 && (O.brk[q] & 36) === 0; }), use = on.includes(g) ? [g] : on; for (const e of use) for (const c of [e, (e + 1) & 3]) put(St.sq[s * 8 + c], 0.5 / use.length); }
    return A;
  }
  function quatOf(R) { // the turn of a rotation (row by row, world = R body) as a quaternion
    const t = R[0] + R[4] + R[8]; let q; if (t > 0) { const s = 2 * Math.sqrt(1 + t); q = [(R[7] - R[5]) / s, (R[2] - R[6]) / s, (R[3] - R[1]) / s, 0.25 * s]; }
    else { const i = R[0] >= R[4] && R[0] >= R[8] ? 0 : R[4] >= R[8] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = 2 * Math.sqrt(1 + R[i * 4] - R[j * 4] - R[k * 4]); q = [0, 0, 0, (R[k * 3 + j] - R[j * 3 + k]) / s]; q[i] = 0.25 * s; q[j] = (R[j * 3 + i] + R[i * 3 + j]) / s; q[k] = (R[k * 3 + i] + R[i * 3 + k]) / s; }
    return q;
  }
  return { make: make, forces: forces, home: home, held: held, CH: CH, frameOf: frameOf, quatOf: quatOf };
})();
