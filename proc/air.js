// The air's tables for the particle engine (spec 6): a build's lattice (proc/lattice.js) laid out for the air's kernels in particle/frame.wgsl (airA to airJ), and the rigid
// trim, where a glide starts. test/cpu_air.js is the kernels' reference on the CPU, as test/cpu_step.js is the step's.
// ast, the static table, in vec4s: each panel (PV of them: its square's four joints, its control point's weights on them, its bound vortex's middle's, then its design vectors
// and numbers in the body frame), each joint's list (its first entry, its panels, its sticks, its covering squares), the lists' entries (a panel and the joint's corner in it; a
// stick, its other joint and its drag's factor; a covering square), and each covering square (its four joints, its area and its chord).
// mx: for each pair of panels (row k, column j), the wash of j's horseshoe at k's bound vortex (xyz) and the lattice's own matrix, the flow of j's horseshoe through k at its collocation point (w).
// inv: the design's solved form, the inverse of that matrix. On the GPU the solved form lies in a table of its own (particle/frame.wgsl's asv), and it follows the paper by itself: a panel whose paper is gone or whose square left its body leaves it, and a panel
// that gets its paper joins the group of the body that it stands on (build 240; airQ to airY). So each body flies on its own lattice (Tony's call C after build 144), and the CPU makes a solved form at the plant alone, for home's image (solved).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.air = (function () {
  'use strict';
  const PV = 10, V3 = FBF.vec, PHYS = FBF.PHYS;
  const PH = 3; // build 146: a panel's horseshoe in vec4s (particle/frame.wgsl's ahs), after the panels' own table: its legs' ways with its sheet's core and its chord, then its surface and its legs' sharers
  function onset(L, P) { // build 205: the stall onset (rad) of a body's flat paper, from the aspect ratio of the flat panels that it has now (P: the panels of a body), all of them as one wing (build 94's rule,
    // proc/lattice.js's model: "horizontal surfaces count as one wing"). NaN for a body with no flat panel. Builds 131 to 204 took each panel's onset from the design: from its whole wing, and on a plane of
    // hulls (build 166) from the smallest plane that has the panel. So on a plane with two engines the older half of the wing stalled at a larger angle than the newer half, and a plane that is the same on
    // both sides did not fly straight. Now the onset comes with each body's own lattice (blocks, view), so a plane that grows, and one that lost a part, stalls as the plane that it is
    const m = L.model, pl = PHYS.plate; let x0 = Infinity, x1 = -Infinity, a = 0;
    for (const k of P) { const p = m.panels[k]; if (Math.abs(m.surfaces[p.surf].n[2]) < 0.7) continue; a += p.area; for (const q of p.corners) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; } }
    return a > 0 ? (pl.stallBase + pl.stallLowAR * Math.exp(-(x1 - x0) * (x1 - x0) / a / pl.stallARScale)) * FBF.D2R : NaN;
  }
  const UP = -1e6; // build 240: the second word of an upright panel (spanOf): no flat panel reaches there
  const flat = (L, k) => Math.abs(L.model.surfaces[L.model.panels[k].surf].n[2]) >= 0.7;
  function spanOf(L, k) { const p = L.model.panels[k]; if (!flat(L, k)) return [Math.fround(p.alphaS), UP]; let a = Infinity, b = -Infinity; for (const q of p.corners) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); } return [a, b]; } // a flat panel's ends along the span (m). An upright one has its own surface's stall onset, the design's, in their place
  function onsets(L, P, F) { const v = onset(L, P); for (const k of P) if (flat(L, k)) F[k] = v; } // a body's flat panels take its onset, into F (a number a panel). An upright panel keeps its own surface's, the design's
  // Build 222 (Tony, 2026-12-24, 09:57, on a lean plane: "likely higher drag"): a stick along a paper edge takes the faired drag (PHYS.build.stick.cdEdge) while a square on it still has paper, and the bare one (cd, four times as much) once none has. Up to build 221 it kept the
  // design's, so a plane that lost its coverings flew with less drag. pack: for each stick up to three of its squares, 10 bits each (1023: none), and bit 30 when its drag follows them. It goes with the stick into the joints' lists (particle/frame.wgsl's airJ)
  // Build 341 (Tony, 2026-12-29, 21:09Z, on a plane that wears feathers: "It's meant to have much less drag, more lift, and be faster." 21:10Z: "Same engine and shape though. Not a whole new thing. This is meant to be a thing we slowly shift the paper to. It's better paper."
  // 2026-12-30, 02:56Z, to a choice of two sets of numbers: "Make it stronger"): a feather square (proc/loot.js's kindOf of its count's word) does two things that paper does not. Its plumes lie over the wood at it: a stick has the share of its drag that its squares of
  // paper are among its squares with a covering. And it is bent as a bird's feather is: a wing's strip whose squares are all feathers is arched by ARCH of its chord. One feather square bends its own part of that arch, so the plane changes square by square. A plane of paper flies as before, to the last digit
  // So pack has squares for each faired stick: for one along paper edges its own (bit 30: bare once none has paper), for a brace, or an edge that one of the plane's forms has no paper at, the three nearest to it (bit 31: it keeps the design's drag without them)
  const BARE = PHYS.build.stick.cd / PHYS.build.stick.cdEdge, LIVE = 0x40000000, NEAR = 0x80000000;
  const ARCH = 0.06; // m a m: how high a wing's strip of feathers is arched over its chord (Claude's number, in the stronger set that Tony chose)
  const feather = (vane, s) => !!vane && FBF.loot.kindOf(vane[s]) > 0; // does square s wear feathers, by the squares' count words vane (none: all paper)
  function pack(St, m) {
    const n = new Uint8Array(St.nS), w = new Uint32Array(St.nS).fill(0x3FFFFFFF), P = St.pos, fair = (k) => m.sticks[St.from[k]].cd < PHYS.build.stick.cd; if (St.nQ > 1023) return w;
    for (let s = 0; s < St.nQ; s++) for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k === FBF.frame.NONE || n[k] > 2 || !fair(k)) continue; w[k] = ((w[k] & ~(1023 << (10 * n[k]))) | (s << (10 * n[k])) | LIVE) >>> 0; n[k]++; }
    if (St.forms > 1) for (let k = 0; k < St.nS; k++) for (let f = 0; f < St.forms && (w[k] & LIVE); f++) { if (!((St.fmP[k] >> f) & 1)) continue; let has = false; for (let i = 0; i < n[k]; i++) if ((St.fmP[St.nS + ((w[k] >>> (10 * i)) & 1023)] >> f) & 1) has = true; if (!has) w[k] = 0x3FFFFFFF; } // a stick that has no paper by the design in one of its forms keeps the design's drag (18 of 1550: a whole plane has no bare stick)
    const mid = (l) => [0, 1, 2].map((i) => l.reduce((t, j) => t + P[j * 4 + i], 0) / l.length), size = (v) => Math.round(1e6 * v), at = []; for (let s = 0; s < St.nQ; s++) at.push(mid([0, 1, 2, 3].map((e) => St.sq[s * 8 + e])));
    for (let k = 0; k < St.nS; k++) { if ((w[k] & LIVE) || !fair(k)) continue; const M = mid([St.lnk[k * 4], St.lnk[k * 4 + 1]]), l = at.map((c, s) => [size(Math.hypot(c[0] - M[0], c[1] - M[1], c[2] - M[2])), size(Math.abs(c[0])), size(c[1]), size(c[2]), s]).sort((p, q) => { for (let i = 0; i < 5; i++) if (p[i] !== q[i]) return p[i] - q[i]; return 0; }); // (in an order that is the same on both sides of the plane)
      let lack = St.fmP[k], v = 0x3FFFFFFF, c = 0; while (c < 3 && l.length) { const t = l.findIndex((q) => (St.fmP[St.nS + q[4]] & lack) !== 0), s = l.splice(Math.max(0, t), 1)[0][4]; v = (v & ~(1023 << (10 * c))) | (s << (10 * c)); c++; lack &= ~St.fmP[St.nS + s]; } if (c) w[k] = (v | NEAR) >>> 0; } // (first one for each form that the stick stands in)
    return w;
  }
  function exposed(St, w, mrk, vane) { // a stick's drag now over the design's, by the marks mrk and the squares' words vane: 1 with paper alone, less by the share that each feather square near it takes away (build 355: proc/loot.js's slickOf, by its kind; up to build 353 all of it), and with no covering left BARE for a stick along paper edges. w: its word of pack
    if (!(w & (LIVE | NEAR))) return 1; let n = 0, f = 0; for (let i = 0; i < 3; i++) { const s = (w >>> (10 * i)) & 1023; if (s === 1023 || (mrk[St.nS + s] & 15) === 15) continue; n++; if (feather(vane, s)) f += FBF.loot.slickOf(vane[s]); } return n === 0 ? (w & LIVE ? BARE : 1) : f === 0 ? 1 : 1 - f / n;
  }
  const isWing = (St, s) => { if (!St.wingJ) return false; let w = true, p = false; for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (!St.wingJ[St.sq[s * 8 + e]]) w = false; if (k < St.nS && St.part[k] === 'wing') p = true; } return w && p; }; // (as proc/grown.js's lift has it)
  const bow = (i, n) => 4 * ARCH * (2 * (i + 0.75) / n - 1); // how far the arch turns the i-th of a strip's n panels, its leading one first (rad, its trailing edge down): an arch's slope at the panel's own point, three quarters down its chord
  function bowsOf(St, L) { // each panel's turn once its square wears feathers, 0 off the wing: the tail and the fins stay flat, so the balance of the plane stays near
    const P = L.model.panels, b = new Float64Array(L.N), first = new Map(), n = new Map(); for (let k = 0; k < L.N; k++) { const g = P[k].gs; if (!first.has(g)) first.set(g, k); n.set(g, (n.get(g) || 0) + 1); }
    for (let k = 0; k < L.N; k++) if (isWing(St, L.sq[k]) && Math.abs(P[k].n[2]) >= 0.7) b[k] = bow(k - first.get(P[k].gs), n.get(P[k].gs)); return b; }
  function make(B, St) { // B: the build (proc/grow.js); St: its live structure (proc/frame.js)
    const L = FBF.lattice.make(B, St), m = L.model, N = L.N, P = m.panels, n = St.n, rho = PHYS.air.rho;
    const inv = new Float64Array(N * N), e = new Float64Array(N), col = new Float64Array(N), self = new Float64Array(N);
    for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col); for (let i = 0; i < N; i++) inv[i * N + k] = col[i]; self[k] = col[k]; } // the solved form, a column a solve; self: its diagonal, a panel's circulation for a unit of its own normal wash
    const mx = new Float32Array(Math.max(4, N * N * 4)), inv32 = new Float32Array(Math.max(4, N * N)); // inv32: the design's solved form
    for (let i = 0; i < N * N; i++) { mx[i * 4] = m.Wx[i]; mx[i * 4 + 1] = m.Wy[i]; mx[i * 4 + 2] = m.Wz[i]; mx[i * 4 + 3] = m.A[i]; inv32[i] = inv[i]; }
    const onS = pack(St, m), bows = bowsOf(St, L), lists = []; for (let j = 0; j < n; j++) lists.push({ p: [], s: [], c: [] });
    for (let k = 0; k < N; k++) for (let c = 0; c < 4; c++) lists[L.host[k * 4 + c]].p.push([k, c]);
    for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], st = m.sticks[St.from[k]], f = 0.25 * rho * st.cd * st.w * st.L; lists[i].s.push([k, j, f]); lists[j].s.push([k, i, f]); } // a stick's cross-flow drag, half to each end
    const covers = [];
    L.coverSq.forEach((s, t) => { if (s < 0) return; const cv = m.cover[t], js = [St.sq[s * 8], St.sq[s * 8 + 1], St.sq[s * 8 + 2], St.sq[s * 8 + 3]]; for (const j of js) lists[j].c.push(covers.length); covers.push({ j: js, area: cv.area, chord: cv.chord, s: s }); });
    let ne = 0; for (const l of lists) ne += l.p.length + l.s.length + l.c.length;
    const pj = []; (St.props || []).forEach((fr, t) => { for (const j of fr) pj.push([j, t]); }); // build 156: the joints where a prop pulls (proc/frame.js's props), a vec4 each after the covering squares (frame.wgsl's airJ): its joint, then (build 166) where its band spar's sticks start in ast and their count
    const ks = St.keels || []; let nk = 0; for (const kl of ks) nk += kl.length; // build 166: each prop's band spar (proc/frame.js's keels), a stick a vec4 after the props' table
    const off = { P: 0, H: PV * N, J: (PV + PH) * N, E: (PV + PH) * N + n, C: (PV + PH) * N + n + ne, T: (PV + PH) * N + n + ne + 2 * covers.length }, at4 = off.T + pj.length + nk, f = new Float32Array((at4 + 64) * 4), under = FBF.weigh.under(St), u = new Uint32Array(f.buffer); // H (build 146): each panel's horseshoe, right after the panels
    if (m.surfaces.length > 32) throw new Error('the air: a leg\'s sharers are a mask of 32 surfaces, and this plane has ' + m.surfaces.length);
    const first = new Int32Array(m.nStrips).fill(-1), count = new Int32Array(m.nStrips);
    for (let k = 0; k < N; k++) { const g = P[k].gs; if (first[g] < 0) first[g] = k; if (k !== first[g] + count[g]) throw new Error('the air: a strip whose panels are not in a row'); count[g]++; } // a strip's panels lie in a row, its leading panel first (proc/lattice.js's mesh)
    for (let k = 0; k < N; k++) {
      const p = P[k], o = k * PV * 4, put = (i, a, b, c, d) => { f[o + i * 4] = a; f[o + i * 4 + 1] = b; f[o + i * 4 + 2] = c; f[o + i * 4 + 3] = d; };
      for (let c = 0; c < 4; c++) { u[o + c] = L.host[k * 4 + c]; f[o + 4 + c] = L.w[k * 12 + 8 + c]; f[o + 8 + c] = L.w[k * 12 + 4 + c]; } // its joints, its control point's weights (Pc), its bound vortex's middle's (M)
      put(3, p.C[0], p.C[1], p.C[2], p.area); put(4, p.M[0], p.M[1], p.M[2], p.chord); put(5, p.Pc[0], p.Pc[1], p.Pc[2], p.cosL); put(6, p.l[0], p.l[1], p.l[2], p.fill); const sp = spanOf(L, k); put(7, p.e1[0], p.e1[1], p.e1[2], sp[0]);
      put(8, p.alphaW, self[k], L.side[k], sp[1]); // build 240: 7 and 8 w: a flat panel's ends along the span, for its body's stall onset (particle/frame.wgsl's airM), or an upright panel's own onset and UP
      if (p.front && first[p.gs] !== k) throw new Error('the air: a leading panel that is not its strip\'s first');
      if (p.control) throw new Error('the air: a panel with a control (the flaps are real paper now)');
      u[o + 36] = (p.front ? 1 : 0) | (p.roundLE ? 2 : 0) | (bows[k] !== 0 ? 4 : 0); u[o + 37] = first[p.gs]; u[o + 38] = count[p.gs]; u[o + 39] = L.sq[k]; // its square in the live structure (build 136: its paper's share that still holds)
      const h = (off.H + PH * k) * 4, wa = p.wakeA || p.wake, wb = p.wakeB || p.wake, mask = (S) => { let b = 0; if (S) for (const t of S) b |= 1 << t; return b >>> 0; }; // build 146: its horseshoe for the other bodies (proc/lattice.js's horseshoe)
      f[h] = wa[0]; f[h + 1] = wa[1]; f[h + 2] = wa[2]; f[h + 3] = p.legCore2; f[h + 4] = wb[0]; f[h + 5] = wb[1]; f[h + 6] = wb[2]; f[h + 7] = p.chord; // its legs' ways, its sheet's core and its chord
      u[h + 8] = p.surf; u[h + 9] = mask(p.shareA); u[h + 10] = mask(p.shareB); u[h + 11] = under[L.sq[k]]; // its surface, and the surfaces that share each leg (a break's); and the mount that its square lies at, plus 1, and 16 times its bay (proc/weigh.js's under)
    }
    let en = off.E;
    for (let j = 0; j < n; j++) {
      const l = lists[j], o = (off.J + j) * 4; u[o] = en; u[o + 1] = l.p.length; u[o + 2] = l.s.length; u[o + 3] = l.c.length;
      for (const q of l.p) { u[en * 4] = q[0]; u[en * 4 + 1] = q[1]; en++; }
      for (const q of l.s) { u[en * 4] = q[0]; u[en * 4 + 1] = q[1]; f[en * 4 + 2] = q[2]; u[en * 4 + 3] = onS[q[0]]; en++; }
      for (const q of l.c) { u[en * 4] = q; en++; }
    }
    covers.forEach((c, t) => { const o = (off.C + 2 * t) * 4; for (let i = 0; i < 4; i++) u[o + i] = c.j[i]; f[o + 4] = c.area; f[o + 5] = c.chord; u[o + 6] = c.s; }); // and its square (build 136)
    { const at = []; let o = off.T + pj.length; for (const kl of ks) { at.push(o); for (const k of kl) u[(o++) * 4] = k; } pj.forEach((e, t) => { const q = (off.T + t) * 4; u[q] = e[0]; u[q + 1] = ks.length ? at[e[1]] : 0; u[q + 2] = ks.length ? ks[e[1]].length | (St.propTwin ? pj.findIndex((r) => r[1] === St.propTwin[e[1]]) + 1 : 0) << 16 : 0; f[q + 3] = St.propX ? St.propX[e[1]] : 0; }); } // build 166: each prop's joint, and its band spar (build 209: and in the count's high half the table's entry, plus one, of the prop that goes before it, proc/frame.js's propTwin); build 167: w the prop's place along the span (m), for its share of the pull
    f.set(FBF.weigh.table(St), at4 * 4); const none = new Uint32Array(St.nS + St.nQ), whole = new Float64Array(St.nQ); for (let q = 0; q < St.nQ; q++) whole[q] = FBF.energy.paper(St, none, St.nS + 2 * q) + FBF.energy.paper(St, none, St.nS + 2 * q + 1); // a square's two ties' shares whole
    return { onS: onS, bows: bows, L: L, N: N, nC: covers.length, nP: pj.length, ast: f, mx: mx, inv: inv32, inv64: inv /* (build 380: the auto trim's form starts from it: proc/lattice.js) */, off: off, self: self, PV: PV, fill0: Float64Array.from(P.map((p) => p.fill)), whole: whole };
  }
  const NONE = 0xFFFFFFFF;
  function held(Air, St, mrk, q) { return (FBF.energy.paper(St, mrk, St.nS + 2 * q) + FBF.energy.paper(St, mrk, St.nS + 2 * q + 1)) / Air.whole[q]; } // the share of square q's paper that still holds (frame.wgsl's paperOn)
  function groupsOf(Air, St, rec) { // each panel's group in a record of the plane (its marks, each joint's piece, the plane, the gone joints): 0 the plane's, 1 and a body's least joint for a body that broke off, or NONE for a panel with no paper, or whose four joints do not stand on one body. The GPU's codes (particle/frame.wgsl's agr)
    const N = Air.N, L = Air.L, lab = rec.lab, gone = rec.gone || null, grp = new Uint32Array(N);
    for (let k = 0; k < N; k++) { const j0 = L.host[k * 4], p = lab[j0]; let one = !(gone && gone[j0]); for (let e = 1; e < 4; e++) if (lab[L.host[k * 4 + e]] !== p) one = false; grp[k] = one && Air.fill0[k] * held(Air, St, rec.mrk, L.sq[k]) > 0 ? (p === rec.main ? 0 : p + 1) : NONE; }
    return grp;
  }
  function solve(L, agr, S) { const g = solveJob(L, agr, S); while (!g.next().done); return S; }
  function* solveJob(L, agr, S) { // build 240: the solved form for the panels' places agr, into S (f32 or f64): for each block the inverse of the lattice's matrix on its panels, and 0 between two blocks and for a panel that is out. Exact, all at once: the GPU's own changes come to the same (particle/frame.wgsl's airY)
    const N = L.N, A = L.model.A, by = new Map(); S.fill(0); for (let k = 0; k < N; k++) if (agr[k] !== NONE) { if (!by.has(agr[k])) by.set(agr[k], []); by.get(agr[k]).push(k); }
    for (const P of by.values()) { const n = P.length, M = new Float64Array(n * n), e = new Float64Array(n), x = new Float64Array(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M[i * n + j] = A[P[i] * N + P[j]]; const piv = new Int32Array(n).map((_, i) => i), lu = { a: M, piv: piv, N: n }; for (let k = 0; k < n; k++) { FBF.lattice.luStep(M, piv, n, k); if (k % 8 === 7) yield; } // (build 292: it stops for a moment now and then, so a flight can work on it a little in each picture: proc/slide.js)
      for (let c = 0; c < n; c++) { if (c % 8 === 7) yield; e.fill(0); e[c] = 1; FBF.lattice.luSolve(lu, e, x); for (let a = 0; a < n; a++) S[P[a] * N + P[c]] = x[a]; } }
    return S;
  }
  function solved(Air, St, rec) { const g = solvedJob(Air, St, rec); let r; do r = g.next(); while (!r.done); return r.value; } // the lattice of a record's plane, as the GPU holds it: home's image takes it (proc/main.js), and the tests
  const still = (Air, St, rec) => ({ agr: groupsOf(Air, St, rec), S: new Float32Array(Air.N * Air.N) }); // build 319: the same with no air force: the GPU works as long on it, and the page saves the solve (up to 0.4 s on a phone). For the self test's clock alone (proc/device.js)
  function* solvedJob(Air, St, rec) { const agr = groupsOf(Air, St, rec), S = new Float32Array(Air.N * Air.N); yield; yield* solveJob(Air.L, agr, S); return { agr: agr, S: S }; } // the same, a piece at a time
  function bodyToWorld(alpha, gamma) { // build 94's, with no slip, bank or heading: the body's y along the path's direction (gamma up from level), turned up by the attack
    const d = [0, Math.cos(gamma), Math.sin(gamma)], x0 = [1, 0, 0], z0 = V3.cross(x0, d), Wm = [x0[0], d[0], z0[0], x0[1], d[1], z0[1], x0[2], d[2], z0[2]], ca = Math.cos(alpha), sa = Math.sin(alpha);
    return V3.mm(Wm, [1, 0, 0, 0, ca, -sa, 0, sa, ca]);
  }
  function view(Air, St, built, mrk, vane, keep) { // keep (build 380): what the auto trim keeps from one view to the next: the panels' own objects (a copy of 405 of them took most of a view's time), the model with its arrays, and the solved form, which then follows the panels that stand (want: 1 for each) in place of deadPanels // build 156: the lattice of the plane as built (proc/grown.js), for its rigid trim: a panel with a joint that is not built is out of the solve (the lattice's dead
    // set), and a stick or a covering square with such a joint has no drag. The design's model stays as it is. mrk (build 161, for the auto trim: proc/trim.js): the marks of the plane as it
    // stands. A square whose paper holds nothing is out too, and one whose paper holds a share pushes with that share (held), as the step's air takes it
    const L = Air.L, m = L.model, N = L.N, panels = keep && keep.panels ? keep.panels : m.panels.map((p) => Object.assign({}, p)), cov = new Uint8Array(N), hung = FBF.weigh.some(St); let out = 0; if (keep) { if (keep.panels) for (let k = 0; k < N; k++) { panels[k].fill = m.panels[k].fill; panels[k].alphaS = m.panels[k].alphaS; } keep.panels = panels; }
    for (let k = 0; k < N; k++) { let on = true; for (let e = 0; e < 4; e++) if (!built[L.host[k * 4 + e]]) on = false; const hd = on && mrk ? held(Air, St, mrk, L.sq[k]) : 1; if (!on || hd === 0) { panels[k].fill = 0; cov[k] = 1; out++; } else { const hg = mrk && hung ? hd * FBF.weigh.lift(St, L.sq[k]) : hd; if (hg < 1) panels[k].fill = Air.fill0[k] * hg; } } // (hung: guns stand on the plane, and the paper under them gives no lift)
    { const P = [], F = panels.map((p) => p.alphaS); for (let k = 0; k < N; k++) if (!cov[k]) P.push(k); onsets(L, P, F); for (let k = 0; k < N; k++) panels[k].alphaS = Math.fround(F[k]); } // build 205: the stall onset of the plane as it stands, as the step's lattice has it
    const v = Object.assign({}, m, { panels: panels, b: new Float64Array(N), G: new Float64Array(N), ws: new Float64Array(N), T: new Float64Array(m.nStrips), Ns: new Float64Array(m.nStrips), KJ: new Float64Array(3 * N), pn: new Float64Array(N), pf: new Float64Array(3 * N), nrm: panels.map((p) => p.n), Rmap: new Map(), dk: null, lc: null, gw: null, nz: null });
    if (keep) { for (let k = 0; k < N; k++) keep.want[k] = 1 - cov[k]; } else FBF.lattice.deadPanels({ model: v, fillCov: cov });
    const dead = new Array(m.sticks.length).fill(true); for (let k = 0; k < St.nS; k++) if (built[St.lnk[k * 4]] && built[St.lnk[k * 4 + 1]]) dead[St.from[k]] = false;
    const sticks = (vn) => { const l = m.sticks.slice(); if (mrk) for (let k = 0; k < St.nS; k++) { const x = exposed(St, Air.onS[k], mrk, vn); if (x !== 1) { const q = m.sticks[St.from[k]]; l[St.from[k]] = Object.assign({}, q, { cd: q.cd * x }); } } return l.filter((q, i) => !dead[i]); }; // build 222: the bare sticks' drag, as the step has it. (build 224: the sticks that stand alone, so a call does not count the others)
    v.sticks = sticks(null);
    v.cover = m.cover.filter((c, t) => { const q = L.coverSq[t]; if (q < 0) return true; for (let e = 0; e < 4; e++) if (!built[St.sq[q * 8 + e]]) return false; return !mrk || held(Air, St, mrk, q) > 0; });
    let worn = 0; if (vane) for (let s = 0; s < St.nQ; s++) if (feather(vane, s) && (mrk[St.nS + s] & 15) !== 15) worn++;
    if (!worn) return { model: v, out: out, paper: null };
    const w = Object.assign({}, v, { sticks: sticks(vane), cover: v.cover.map((c) => { const q = L.coverSq[m.cover.indexOf(c)]; return q < 0 || !feather(vane, q) ? c : Object.assign({}, c, { rub: FBF.loot.rubOf(vane[q]) }); }), panels: panels.map((p, k) => { if (cov[k] || !feather(vane, L.sq[k])) return p; const d = Air.bows[k], rub = FBF.loot.rubOf(vane[L.sq[k]]); if (d === 0) return Object.assign({}, p, { rub: rub }); const n = [p.n[0], p.n[1] - d, p.n[2]], q = 1 / Math.hypot(n[0], n[1], n[2]); return Object.assign({}, p, { n: [n[0] * q, n[1] * q, n[2] * q], bow: d, rub: rub }); }) }); w.nrm = w.panels.map((p) => p.n);
    return { model: w, out: out, paper: v }; // build 341: vane: the squares' count words, for the feathers that they wear. paper: the same plane with paper in their place, or null when it wears none
  }
  function rigid(m, o, a, V, T) { // the rigid plane's forces and pitch moment in its body axes, at the attack a and the speed V: the air's on the lattice m, about the balance point o.cg (build 156: the
    // plane as built has its own), and each prop's pull T along the nose at its own height (o.zs)
    const r = FBF.lattice.aero(m, [0, V * Math.cos(a), -V * Math.sin(a)], [0, 0, 0], [0, 0, 0], null), cg = o ? o.cg : null; let Fy = r.F[1], Mx = r.M[0];
    if (cg) Mx -= cg[1] * r.F[2] - cg[2] * r.F[1];
    if (o && T) for (const z of o.zs) { Fy += T; Mx -= (z - cg[2]) * T; }
    return [Fy, r.F[2], Mx];
  }
  function newton3(res, x, vAt) { // Newton with a line search on three numbers (build 94's newtonTrim); x[vAt] is a speed, which stays above 0.5 m/s
    for (let it = 0; it < 80; it++) {
      const r = res(x), nr = Math.hypot(r[0], r[1], r[2]); if (nr < 1e-12) break;
      const J = []; for (let k = 0; k < 3; k++) { const y = x.slice(); y[k] += 1e-6; const r2 = res(y); J.push(r2.map((q, i) => (q - r[i]) / 1e-6)); }
      const M = [J[0][0], J[1][0], J[2][0], J[0][1], J[1][1], J[2][1], J[0][2], J[1][2], J[2][2]], d = V3.mv(V3.inv3(M), [-r[0], -r[1], -r[2]]);
      let al = 1; for (; al > 1e-4; al *= 0.5) { const y = x.map((q, i) => q + al * d[i]), r2 = res(y); if (y[vAt] > 0.5 && Math.hypot(r2[0], r2[1], r2[2]) < nr) { x = y; break; } }
      if (al <= 1e-4) break;
    }
    return x;
  }
  function trim(L, W, o) { // the rigid flight with no flap bent: the attack a, the speed V and the path angle gam where the forces and the pitch moment balance the weight W (Newton, as build 94's newtonTrim); rn: what is left of them.
    // o (build 156): the plane as built, { model (view), cg, zs (its props' heights), pull (N a prop) }; without it the whole design's glide
    const m = o ? o.model : L.model, T = o ? o.pull : 0;
    const res = (x) => { const f = rigid(m, o, x[0], x[1], T), gb = V3.mtv(bodyToWorld(x[0], x[2]), [0, 0, -W]); return [(f[0] + gb[1]) / W, (f[1] + gb[2]) / W, f[2] / (W * 0.1)]; };
    const x = newton3(res, [6 * FBF.D2R, 3.5, -0.22], 1), r = res(x);
    return { a: x[0], V: x[1], gam: x[2], rn: Math.hypot(r[0], r[1], r[2]) };
  }
  function level(L, W, o) { // build 156 (Tony's B at build 155: the props pull with a steady force): the pull that holds the rigid plane level, with its attack and its speed there. o as in trim
    const m = o.model || L.model, res = (x) => { const f = rigid(m, o, x[0], x[1], x[2]), gb = V3.mtv(bodyToWorld(x[0], 0), [0, 0, -W]); return [(f[0] + gb[1]) / W, (f[1] + gb[2]) / W, f[2] / (W * 0.1)]; };
    const g = trim(L, W, o.model ? Object.assign({}, o, { pull: 0 }) : null), x = newton3(res, [g.a, g.V, W / (4 * Math.max(1, o.zs.length))], 1), r = res(x);
    return { a: x[0], V: x[1], pull: x[2], rn: Math.hypot(r[0], r[1], r[2]) };
  }
  function last(Air, St) { // build 205: the plane in its last form, whole, as the rigid trim takes it (trim's o): the frame of a plane of forms holds the parts of every form, and only the last form's fly here. null
    // for a frame of one form: its lattice is the plane's own
    if (!(St.forms > 1)) return null; if (Air._last) return Air._last;
    const im = FBF.grown.image(St, FBF.grown.whole(St)); return (Air._last = { model: view(Air, St, im.built, im.mrk).model, cg: im.c, zs: FBF.grown.props(St, null).map((j) => St.pos[j * 4 + 2]), M: im.M, pull: 0 });
  }
  function cruise(Air, St, f) { const w = FBF.grown.whole(St, f), im = FBF.grown.image(St, w, f), sx = { on: w, c: im.c, M: im.M, mrk: im.mrk }, g = edge(Air, St, sx, view(Air, St, w, im.mrk).model); let r; do r = g.next(); while (!r.done); return r.value; } // build 205: the level flight of the plane in form f, whole: its speed V (m/s) and the pull of all its props (N). For the motor's size and its bands (proc/motor.js's needOf and carry), at the plant. (The lift and the drag both grow
    // with the speed squared, so one solve gives an attack's level flight.) Build 211: as the auto trim flies it (proc/trim.js). At an attack one solve with flat strips and one with the tail's strips up by TB give the angle that balances the moment about the balance point, and a third gives the
    // flight there. Three attacks a degree apart, about the design's own, give the front side's edge by their parabola. Within 2% of the trims' pull in the forms with their cabin. Builds 205 to 210 took flat strips and the design's attack: 7% too little on the two-engine plane, whose balance point lies far ahead
  function* edge(Air, St, sx, m, was) { // was (build 380): the last answer for nearly the same plane: three calls then, one an attack, in place of nine // the same for any plane sx ({ on, c, M, mrk }) on its lattice m (view), a call of the lattice's air at a time (build 341: the auto trim asks it for the plane as it would be with paper in its feathers' place)
    const w = sx.on, d = design(Air, St), W = sx.M * PHYS.g, Tr = Air._strips || (Air._strips = FBF.trim.make(St, Air)), c = sx.c, TB = 5 * FBF.D2R, dg = FBF.D2R;
    const pj = FBF.grown.props(St, w, sx.mrk), up = pj.reduce((v, j) => v + St.pos[j * 4 + 2] - c[2], 0) / Math.max(1, pj.length), sp = FBF.grown.split(St, w); // up: how far the props' line lies over the balance point
    const fly = function* (a, t) { const ca = Math.cos(a), sa = Math.sin(a); Tr.ang.fill(0); Tr.ang[2] = t; Tr.ang[4] = sp; FBF.trim.bend(Tr, Tr.ang, m.panels); const r = FBF.lattice.aero(m, [0, d.V * ca, -d.V * sa], [0, 0, 0], [0, 0, 0], null, null, Tr.fio); yield; const D = r.F[2] * sa - r.F[1] * ca;
      return { k: W / (r.F[2] * ca + r.F[1] * sa + D * sa / ca), T: D / ca, M: r.M[0] - (c[1] * r.F[2] - c[2] * r.F[1]) - up * D / ca }; }; // T: the pull (it lies along the nose, a up from the path), k: the speed squared, of the design's, that carries the weight
    const at = function* (a, w) { if (w) { const q = yield* fly(a, w.t), dt = Math.abs(w.M) > 1e-9 ? -q.M / w.M : 1; if (Math.abs(dt) < 1.5 * dg) { const k = q.k + w.k * dt, T = q.T + w.T * dt; return { V: d.V * Math.sqrt(k), pull: k * T, way: { t: w.t + dt, M: w.M, k: w.k, T: w.T } }; } } // (build 380: the tail's angle that balanced the last plane, and the rest of the way along its slopes)
      const q0 = yield* fly(a, 0), q1 = yield* fly(a, -TB), t = -TB * Math.max(-3, Math.min(3, q0.M / (q0.M - q1.M))), q = yield* fly(a, t), o = Math.abs(t) > 0.2 * TB ? q : q1, dt = o === q ? t : -TB; return { V: d.V * Math.sqrt(q.k), pull: q.k * q.T, way: { t: t, M: (o.M - q0.M) / dt, k: (o.k - q0.k) / dt, T: (o.T - q0.T) / dt } }; };
    const w3 = was || [null, null, null], Q = [yield* at(d.a - dg, w3[0]), yield* at(d.a, w3[1]), yield* at(d.a + dg, w3[2])], c1 = (v) => (v(Q[2]) - v(Q[0])) / 2, c2 = (v) => (v(Q[2]) + v(Q[0])) / 2 - v(Q[1]), P = (q) => q.pull, V = (q) => q.V, u = c2(P) > 0 ? Math.max(-2, Math.min(2, (-LIFT * W * dg - c1(P)) / (2 * c2(P)))) : 0;
    return { V: Q[1].V + c1(V) * u + c2(V) * u * u, pull: Q[1].pull + c1(P) * u + c2(P) * u * u, a: d.a + u * dg, way: Q.map((q) => q.way) };
  }
  const LIFT = 0.3; // rad a rad: the plane's front side is where a degree more attack lifts its path by this much of a degree at the least (proc/trim.js, whose number it was). Claude's number (build 163)
  function front(m, W) { // build 209: the level flight of the lattice m under the weight W at its front side's edge, with flat strips: the attack at which a degree more attack saves LIFT of a degree of path, so LIFT times the weight (a
    // rad) of the pull. The strips hold the pitch there, so its moment does not count. The lift and the drag grow with the speed squared, so one solve gives an attack's level flight. Returns the attack, the speed and the whole pull
    const at = (a) => { const V = 3.5, ca = Math.cos(a), sa = Math.sin(a), r = FBF.lattice.aero(m, [0, V * ca, -V * sa], [0, 0, 0], [0, 0, 0], null), D = r.F[2] * sa - r.F[1] * ca, k = W / (r.F[2] * ca + r.F[1] * sa + D * sa / ca); return { a: a, V: V * Math.sqrt(k), pull: k * D / ca }; };
    const h = 0.25 * FBF.D2R; let lo = 2 * FBF.D2R, hi = 12 * FBF.D2R; for (let i = 0; i < 7; i++) { const a = 0.5 * (lo + hi); if (at(a + h).pull - at(a - h).pull < -LIFT * W * 2 * h) lo = a; else hi = a; }
    return at(0.5 * (lo + hi));
  }
  function design(Air, St) { // build 169: the design's own level flight with flat strips, on every prop's pull (level), or its glide with no prop (trim): the one flight of the design, for the
    // trim's reference (proc/trim.js's ref) and the props' match (proc/main.js's plant). Build 205: a plane of forms flies it in its last form. Build 209: a plane of hulls flies it at its front side's edge (front). Its flat strips alone
    // would hold it at 10.6 degrees, near its stall, since its balance point lies far back, and a trim that reads its attack from there lets a lopsided plane fly slow, with its strips past their free travel
    if (Air._design) return Air._design;
    const o = last(Air, St) || { cg: [0, 0, 0], zs: FBF.grown.props(St, null).map((j) => St.pos[j * 4 + 2]), M: St.mass }, zs = o.zs, W = o.M * PHYS.g;
    if (St.hullX && St.hullX.length > 1) { const t = front(o.model || Air.L.model, W); return (Air._design = { a: t.a, V: t.V, gam: 0, pull: t.pull / Math.max(1, zs.length) }); }
    const t = zs.length ? level(Air.L, W, o) : trim(Air.L, W, o);
    return (Air._design = zs.length ? { a: t.a, V: t.V, gam: 0, pull: t.pull } : { a: t.a, V: t.V, gam: t.gam, pull: 0 });
  }
  function start(A, St, Wd, o) { // a cruise's start (Tony's call A, 2026-12-11, and his note at build 132): the plane at its rigid trim, its balance point Wd.W.cruise m over the ground above home, along the throws'
    // direction (+y). The shift is a single-precision number, as the step's inputs carry it, so the CPU and the GPU set the same places. o (build 156): the plane as built, with its mass o.M (trim's o); none: the whole plane
    const w = o || last(A, St), T = trim(A.L, (w ? w.M : St.mass) * PHYS.g, w || undefined), th = T.a + T.gam; // the pose: a turn about x by the attack and the path angle together
    return { v: [0, T.V * Math.cos(T.gam), T.V * Math.sin(T.gam)], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, Math.fround(Wd.ground + Wd.W.cruise)], trim: T };
  }
  return { make: make, still: still, pack: pack, exposed: exposed, BARE: BARE, trim: trim, level: level, cruise: cruise, edge: edge, feather: feather, ARCH: ARCH, bowsOf: bowsOf, NEAR: NEAR, front: front, LIFT: LIFT, design: design, last: last, view: view, start: start, bodyToWorld: bodyToWorld, solve: solve, solved: solved, solvedJob: solvedJob, onsets: onsets, groupsOf: groupsOf, spanOf: spanOf, held: held, UP: UP, PV: PV, PH: PH, NONE: NONE };
})();
