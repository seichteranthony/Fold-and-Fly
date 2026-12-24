// The air's tables for the particle engine (spec 6): a build's lattice (proc/lattice.js) laid out for the air's kernels in particle/frame.wgsl (airA to airJ), and the rigid
// trim, where a glide starts. test/cpu_air.js is the kernels' reference on the CPU, as test/cpu_step.js is the step's.
// ast, the static table, in vec4s: each panel (PV of them: its square's four joints, its control point's weights on them, its bound vortex's middle's, then its design vectors
// and numbers in the body frame), each joint's list (its first entry, its panels, its sticks, its covering squares), the lists' entries (a panel and the joint's corner in it; a
// stick, its other joint and its drag's factor; a covering square), and each covering square (its four joints, its area and its chord).
// mx: for each pair of panels (row k, column j), the wash of j's horseshoe at k's bound vortex (xyz) and the solved form, the inverse of the lattice's matrix (w).
// inv: that solved form alone. On the GPU a panel with no paper left leaves mx's solved form (build 136), and home puts inv back.
// Build 145 (Tony's call C after build 144): each body flies on its own lattice. blocks(Air, St, rec) makes, from a read's record, each group's own solved form (the inverse of the
// design's lattice matrix on its panels), a slice at a time, for proc/lvjob.js's lattice job. inv64 keeps the design's solved form in f64 for it.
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
  const FS = (N) => 2 * N + 2; // where the panels' stall onsets start in agr (a panel a word, as f32 bits): after the groups, the act's plane, the count of the other groups and their labels
  function onsets(L, P, F) { const v = onset(L, P); for (const k of P) if (Math.abs(L.model.surfaces[L.model.panels[k].surf].n[2]) >= 0.7) F[k] = v; } // a body's flat panels take its onset, into F (a number a panel). An upright panel keeps its own surface's, the design's
  // Build 222 (Tony, 2026-12-24, 09:57, on a lean plane: "likely higher drag"): a stick along a paper edge takes the faired drag (PHYS.build.stick.cdEdge) while a square on it still has paper, and the bare one (cd, four times as much) once none has. Up to build 221 it kept the
  // design's, so a plane that lost its coverings flew with less drag. pack: for each stick up to three of its squares, 10 bits each (1023: none), and bit 30 when its drag follows them. It goes with the stick into the joints' lists (particle/frame.wgsl's airJ)
  const BARE = PHYS.build.stick.cd / PHYS.build.stick.cdEdge, LIVE = 0x40000000;
  function pack(St, m) {
    const n = new Uint8Array(St.nS), w = new Uint32Array(St.nS).fill(0x3FFFFFFF); if (St.nQ > 1023) return w;
    for (let s = 0; s < St.nQ; s++) for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (k === FBF.frame.NONE || n[k] > 2 || !(m.sticks[St.from[k]].cd < PHYS.build.stick.cd)) continue; w[k] = ((w[k] & ~(1023 << (10 * n[k]))) | (s << (10 * n[k])) | LIVE) >>> 0; n[k]++; }
    if (St.forms > 1) for (let k = 0; k < St.nS; k++) for (let f = 0; f < St.forms + St.longs && (w[k] & LIVE); f++) { if (!((St.fmP[k] >> f) & 1)) continue; let has = false; for (let i = 0; i < n[k]; i++) if ((St.fmP[St.nS + ((w[k] >>> (10 * i)) & 1023)] >> f) & 1) has = true; if (!has) w[k] = 0x3FFFFFFF; } // a stick that has no paper by the design in one of its forms keeps the design's drag (18 of 1550: a whole plane has no bare stick)
    return w;
  }
  function exposed(St, w, mrk) { // a stick's drag now over the design's: BARE when none of its squares has paper by the marks mrk, else 1. w: its word of pack
    if (!(w & LIVE)) return 1; for (let i = 0; i < 3; i++) { const s = (w >>> (10 * i)) & 1023; if (s < 1023 && (mrk[St.nS + s] & 15) !== 15) return 1; } return BARE;
  }
  function make(B, St) { // B: the build (proc/grow.js); St: its live structure (proc/frame.js)
    const L = FBF.lattice.make(B, St), m = L.model, N = L.N, P = m.panels, n = St.n, rho = PHYS.air.rho;
    const inv = new Float64Array(N * N), e = new Float64Array(N), col = new Float64Array(N), self = new Float64Array(N);
    for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col); for (let i = 0; i < N; i++) inv[i * N + k] = col[i]; self[k] = col[k]; } // the solved form, a column a solve; self: its diagonal, a panel's circulation for a unit of its own normal wash
    const mx = new Float32Array(Math.max(4, N * N * 4)), inv32 = new Float32Array(Math.max(4, N * N)); // inv32: the design's solved form alone, for the way home (build 136: lost paper changes mx's)
    for (let i = 0; i < N * N; i++) { mx[i * 4] = m.Wx[i]; mx[i * 4 + 1] = m.Wy[i]; mx[i * 4 + 2] = m.Wz[i]; mx[i * 4 + 3] = inv[i]; inv32[i] = inv[i]; }
    const onS = pack(St, m), lists = []; for (let j = 0; j < n; j++) lists.push({ p: [], s: [], c: [] });
    for (let k = 0; k < N; k++) for (let c = 0; c < 4; c++) lists[L.host[k * 4 + c]].p.push([k, c]);
    for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], st = m.sticks[St.from[k]], f = 0.25 * rho * st.cd * st.w * st.L; lists[i].s.push([k, j, f]); lists[j].s.push([k, i, f]); } // a stick's cross-flow drag, half to each end
    const covers = [];
    L.coverSq.forEach((s, t) => { if (s < 0) return; const cv = m.cover[t], js = [St.sq[s * 8], St.sq[s * 8 + 1], St.sq[s * 8 + 2], St.sq[s * 8 + 3]]; for (const j of js) lists[j].c.push(covers.length); covers.push({ j: js, area: cv.area, chord: cv.chord, s: s }); });
    let ne = 0; for (const l of lists) ne += l.p.length + l.s.length + l.c.length;
    const pj = []; (St.props || []).forEach((fr, t) => { for (const j of fr) pj.push([j, t]); }); // build 156: the joints where a prop pulls (proc/frame.js's props), a vec4 each after the covering squares (frame.wgsl's airJ): its joint, then (build 166) where its band spar's sticks start in ast and their count
    const ks = St.keels || []; let nk = 0; for (const kl of ks) nk += kl.length; // build 166: each prop's band spar (proc/frame.js's keels), a stick a vec4 after the props' table
    const off = { P: 0, H: PV * N, J: (PV + PH) * N, E: (PV + PH) * N + n, C: (PV + PH) * N + n + ne, T: (PV + PH) * N + n + ne + 2 * covers.length }, f = new Float32Array(Math.max(4, (off.T + pj.length + nk) * 4)), u = new Uint32Array(f.buffer); // H (build 146): each panel's horseshoe, right after the panels
    if (m.surfaces.length > 32) throw new Error('the air: a leg\'s sharers are a mask of 32 surfaces, and this plane has ' + m.surfaces.length);
    const first = new Int32Array(m.nStrips).fill(-1), count = new Int32Array(m.nStrips);
    for (let k = 0; k < N; k++) { const g = P[k].gs; if (first[g] < 0) first[g] = k; if (k !== first[g] + count[g]) throw new Error('the air: a strip whose panels are not in a row'); count[g]++; } // a strip's panels lie in a row, its leading panel first (proc/lattice.js's mesh)
    for (let k = 0; k < N; k++) {
      const p = P[k], o = k * PV * 4, put = (i, a, b, c, d) => { f[o + i * 4] = a; f[o + i * 4 + 1] = b; f[o + i * 4 + 2] = c; f[o + i * 4 + 3] = d; };
      for (let c = 0; c < 4; c++) { u[o + c] = L.host[k * 4 + c]; f[o + 4 + c] = L.w[k * 12 + 8 + c]; f[o + 8 + c] = L.w[k * 12 + 4 + c]; } // its joints, its control point's weights (Pc), its bound vortex's middle's (M)
      put(3, p.C[0], p.C[1], p.C[2], p.area); put(4, p.M[0], p.M[1], p.M[2], p.chord); put(5, p.Pc[0], p.Pc[1], p.Pc[2], p.cosL); put(6, p.l[0], p.l[1], p.l[2], p.fill); put(7, p.e1[0], p.e1[1], p.e1[2], 0); // (up to build 204 its stall onset in w: agr has it now)
      put(8, p.alphaW, self[k], L.side[k], 0);
      if (p.front && first[p.gs] !== k) throw new Error('the air: a leading panel that is not its strip\'s first');
      if (p.control) throw new Error('the air: a panel with a control (the flaps are real paper now)');
      u[o + 36] = (p.front ? 1 : 0) | (p.roundLE ? 2 : 0); u[o + 37] = first[p.gs]; u[o + 38] = count[p.gs]; u[o + 39] = L.sq[k]; // its square in the live structure (build 136: its paper's share that still holds)
      const h = (off.H + PH * k) * 4, wa = p.wakeA || p.wake, wb = p.wakeB || p.wake, mask = (S) => { let b = 0; if (S) for (const t of S) b |= 1 << t; return b >>> 0; }; // build 146: its horseshoe for the other bodies (proc/lattice.js's horseshoe)
      f[h] = wa[0]; f[h + 1] = wa[1]; f[h + 2] = wa[2]; f[h + 3] = p.legCore2; f[h + 4] = wb[0]; f[h + 5] = wb[1]; f[h + 6] = wb[2]; f[h + 7] = p.chord; // its legs' ways, its sheet's core and its chord
      u[h + 8] = p.surf; u[h + 9] = mask(p.shareA); u[h + 10] = mask(p.shareB); u[h + 11] = 0; // its surface, and the surfaces that share each leg (a break's)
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
    const none = new Uint32Array(St.nS + St.nQ), whole = new Float64Array(St.nQ); for (let q = 0; q < St.nQ; q++) whole[q] = FBF.energy.paper(St, none, St.nS + 2 * q) + FBF.energy.paper(St, none, St.nS + 2 * q + 1); // a square's two ties' shares whole
    const Air = { onS: onS, L: L, N: N, nC: covers.length, nP: pj.length, ast: f, mx: mx, inv: inv32, inv64: inv, off: off, self: self, PV: PV, fill0: Float64Array.from(P.map((p) => p.fill)), whole: whole };
    Air.design = { mx: mx, agr: new Uint32Array(3 * N + 2), ael: new Uint32Array(N), m: 0, groups: 1 }; new Float32Array(Air.design.agr.buffer).set(P.map((p) => p.alphaS), FS(N)); // the design's lattice: one group (the plane's, label 0) with every panel, and no other; and each panel's stall onset
    return Air;
  }
  const NONE = 0xFFFFFFFF;
  function held(Air, St, mrk, q) { return (FBF.energy.paper(St, mrk, St.nS + 2 * q) + FBF.energy.paper(St, mrk, St.nS + 2 * q + 1)) / Air.whole[q]; } // the share of square q's paper that still holds (frame.wgsl's paperOn)
  function* blocks(Air, St, rec) { // build 145: each body's own lattice from a read's record (proc/stands.js's record: the marks, each joint's piece, the plane). A panel is in its piece's group
    // when its four joints lie on one piece that is still in the step (build 153) and its paper holds; any other panel is left out (NONE). A group's solved form is the inverse of the design's lattice matrix on its panels:
    // from the design's solved form S less the other panels R (S_PP - S_PR S_RR^-1 S_RP) where R is the smaller set, else from the lattice's matrix on the group (A_PP^-1). Both are exact, and
    // the set's sizes alone choose the way, so the same record gives the same numbers. Returns mx (the design's wash, and each group's solved form, 0 between two groups), agr (the GPU's
    // table, particle/frame.wgsl's agr: each panel's group, the act's plane, the count of the other groups and their labels, and from build 205 each panel's stall onset), ael (the panels left out, in their order: places 1 to m, the
    // others 0), m, and the count of groups
    const N = Air.N, grp = groupsOf(Air, St, rec), by = new Map();
    for (let k = 0; k < N; k++) if (grp[k] !== NONE) { if (!by.has(grp[k])) by.set(grp[k], []); by.get(grp[k]).push(k); }
    const mx = Float32Array.from(Air.mx); noSolve(mx, N);
    const agr = new Uint32Array(3 * N + 2), F = new Float32Array(agr.buffer, 4 * FS(N), N); F.set(Air.L.model.panels.map((p) => p.alphaS)); // each panel's stall onset: its body's (build 205)
    yield 'groups';
    for (const g of Array.from(by.keys()).sort((a, b) => a - b)) {
      const P = by.get(g), R = others(N, P); onsets(Air.L, P, F);
      if (R.length < P.length) yield* schur(Air.inv64, N, P, R, mx); else yield* direct(Air.L.model.A, N, P, mx);
    }
    const ael = new Uint32Array(N); let m = 0; for (let k = 0; k < N; k++) if (grp[k] === NONE) ael[k] = ++m;
    const labs = Array.from(by.keys()).filter((g) => g !== rec.main).sort((a, b) => a - b); agr.set(grp); agr[N + 1] = labs.length; agr.set(labs, N + 2); // the groups other than the plane's, whose pieces need their own frames (airM)
    return { mx: mx, agr: agr, ael: ael, m: m, groups: by.size };
  }
  function groupsOf(Air, St, rec) { // each panel's group (its piece's label) or NONE, then the record's plane. Build 153: a panel of a part that left the step (the record's gone joints) has no group, so
    // that part has no lattice, no frame of its own and no flow to the other bodies: the air flies the bodies that are still in the step
    const N = Air.N, L = Air.L, lab = rec.lab, gone = rec.gone || null, grp = new Uint32Array(N + 1);
    for (let k = 0; k < N; k++) { const j0 = L.host[k * 4], p = lab[j0]; let one = !(gone && gone[j0]); for (let e = 1; e < 4; e++) if (lab[L.host[k * 4 + e]] !== p) one = false; grp[k] = one && Air.fill0[k] * held(Air, St, rec.mrk, L.sq[k]) > 0 ? p : NONE; }
    grp[N] = rec.main; return grp;
  }
  function noSolve(mx, N) { for (let i = 0; i < N * N; i++) mx[i * 4 + 3] = 0; } // no solved form between any two panels yet
  function others(N, P) { const inP = new Uint8Array(N), R = []; for (const k of P) inP[k] = 1; for (let k = 0; k < N; k++) if (!inP[k]) R.push(k); return R; }
  function sub(M, N, a, b) { const na = a.length, nb = b.length, out = new Float64Array(na * nb); for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) out[i * nb + j] = M[a[i] * N + b[j]]; return out; } // M's rows a and columns b
  function* schur(S, N, P, R, mx) { // the group's solved form from the design's, a column a slice: S_PP - S_PR (S_RR^-1 S_RP)
    const nr = R.length, lu = nr ? yield* FBF.lattice.luJob(sub(S, N, R, R), nr) : null, b = new Float64Array(nr), x = new Float64Array(nr);
    for (let c = 0; c < P.length; c++) { schurCol(S, N, P, R, lu, b, x, c, mx); yield 'block'; }
  }
  function schurCol(S, N, P, R, lu, b, x, c, mx) { // column c of the group: S_Pc less S_PR times the solve of S_RR for S_Rc
    const nr = R.length, pc = P[c];
    if (nr) { for (let t = 0; t < nr; t++) b[t] = S[R[t] * N + pc]; FBF.lattice.luSolve(lu, b, x); }
    for (let a = 0; a < P.length; a++) { const pa = P[a], o = pa * N; let v = S[o + pc]; for (let t = 0; t < nr; t++) v -= S[o + R[t]] * x[t]; mx[(o + pc) * 4 + 3] = v; }
  }
  function* direct(A, N, P, mx) { // the group's solved form from the lattice's matrix on its panels, a column a slice: A_PP^-1
    const np = P.length, lu = yield* FBF.lattice.luJob(sub(A, N, P, P), np), e = new Float64Array(np), x = new Float64Array(np);
    for (let c = 0; c < np; c++) { directCol(lu, P, N, e, x, c, mx); yield 'block'; }
  }
  function directCol(lu, P, N, e, x, c, mx) { e.fill(0); e[c] = 1; FBF.lattice.luSolve(lu, e, x); for (let a = 0; a < P.length; a++) mx[(P[a] * N + P[c]) * 4 + 3] = x[a]; } // column c of A_PP^-1
  function bodyToWorld(alpha, gamma) { // build 94's, with no slip, bank or heading: the body's y along the path's direction (gamma up from level), turned up by the attack
    const d = [0, Math.cos(gamma), Math.sin(gamma)], x0 = [1, 0, 0], z0 = V3.cross(x0, d), Wm = [x0[0], d[0], z0[0], x0[1], d[1], z0[1], x0[2], d[2], z0[2]], ca = Math.cos(alpha), sa = Math.sin(alpha);
    return V3.mm(Wm, [1, 0, 0, 0, ca, -sa, 0, sa, ca]);
  }
  function view(Air, St, built, mrk) { // build 156: the lattice of the plane as built (proc/grown.js), for its rigid trim: a panel with a joint that is not built is out of the solve (the lattice's dead
    // set), and a stick or a covering square with such a joint has no drag. The design's model stays as it is. mrk (build 161, for the auto trim: proc/trim.js): the marks of the plane as it
    // stands. A square whose paper holds nothing is out too, and one whose paper holds a share pushes with that share (held), as the step's air takes it
    const L = Air.L, m = L.model, N = L.N, panels = m.panels.map((p) => Object.assign({}, p)), cov = new Uint8Array(N); let out = 0;
    for (let k = 0; k < N; k++) { let on = true; for (let e = 0; e < 4; e++) if (!built[L.host[k * 4 + e]]) on = false; const hd = on && mrk ? held(Air, St, mrk, L.sq[k]) : 1; if (!on || hd === 0) { panels[k].fill = 0; cov[k] = 1; out++; } else if (hd < 1) panels[k].fill = Air.fill0[k] * hd; }
    { const P = [], F = panels.map((p) => p.alphaS); for (let k = 0; k < N; k++) if (!cov[k]) P.push(k); onsets(L, P, F); for (let k = 0; k < N; k++) panels[k].alphaS = Math.fround(F[k]); } // build 205: the stall onset of the plane as it stands, as the step's lattice has it
    const v = Object.assign({}, m, { panels: panels, b: new Float64Array(N), G: new Float64Array(N), ws: new Float64Array(N), T: new Float64Array(m.nStrips), Ns: new Float64Array(m.nStrips), KJ: new Float64Array(3 * N), pn: new Float64Array(N), pf: new Float64Array(3 * N), nrm: panels.map((p) => p.n), Rmap: new Map(), dk: null, lc: null, gw: null, nz: null });
    FBF.lattice.deadPanels({ model: v, fillCov: cov });
    if (mrk) { v.sticks = m.sticks.slice(); for (let k = 0; k < St.nS; k++) { const x = exposed(St, Air.onS[k], mrk); if (x !== 1) { const q = m.sticks[St.from[k]]; v.sticks[St.from[k]] = Object.assign({}, q, { cd: q.cd * x }); } } } // build 222: the bare sticks' drag, as the step has it
    const dead = new Array(m.sticks.length).fill(true); for (let k = 0; k < St.nS; k++) if (built[St.lnk[k * 4]] && built[St.lnk[k * 4 + 1]]) dead[St.from[k]] = false; v.sticks = v.sticks.filter((q, i) => !dead[i]); // (build 224: the sticks that stand alone, so a call does not count the others)
    v.cover = m.cover.filter((c, t) => { const q = L.coverSq[t]; if (q < 0) return true; for (let e = 0; e < 4; e++) if (!built[St.sq[q * 8 + e]]) return false; return !mrk || held(Air, St, mrk, q) > 0; });
    return { model: v, out: out };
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
  function cruise(Air, St, f) { // build 205: the level flight of the plane in form f, whole: its speed V (m/s) and the pull of all its props (N). For the motor's size and its bands (proc/motor.js's needOf and carry), at the plant. (The lift and the drag both grow
    // with the speed squared, so one solve gives an attack's level flight.) Build 211: as the auto trim flies it (proc/trim.js). At an attack one solve with flat strips and one with the tail's strips up by TB give the angle that balances the moment about the balance point, and a third gives the
    // flight there. Three attacks a degree apart, about the design's own, give the front side's edge by their parabola. Within 2% of the trims' pull in the forms with their cabin. Builds 205 to 210 took flat strips and the design's attack: 7% too little on the two-engine plane, whose balance point lies far ahead
    const w = FBF.grown.whole(St, f), im = FBF.grown.image(St, w, f), d = design(Air, St), W = im.M * PHYS.g, m = view(Air, St, w, im.mrk).model, Tr = Air._strips || (Air._strips = FBF.trim.make(St, Air)), c = im.c, TB = 5 * FBF.D2R, dg = FBF.D2R;
    const pj = FBF.grown.props(St, w, im.mrk), up = pj.reduce((v, j) => v + St.pos[j * 4 + 2] - c[2], 0) / Math.max(1, pj.length), sp = FBF.grown.split(St, w); // up: how far the props' line lies over the balance point
    const fly = (a, t) => { const ca = Math.cos(a), sa = Math.sin(a); Tr.ang.fill(0); Tr.ang[2] = t; Tr.ang[4] = sp; FBF.trim.bend(Tr, Tr.ang); const r = FBF.lattice.aero(m, [0, d.V * ca, -d.V * sa], [0, 0, 0], [0, 0, 0], null, null, Tr.fio), D = r.F[2] * sa - r.F[1] * ca;
      return { k: W / (r.F[2] * ca + r.F[1] * sa + D * sa / ca), T: D / ca, M: r.M[0] - (c[1] * r.F[2] - c[2] * r.F[1]) - up * D / ca }; }; // T: the pull (it lies along the nose, a up from the path), k: the speed squared, of the design's, that carries the weight
    const at = (a) => { const q0 = fly(a, 0), q1 = fly(a, -TB), q = fly(a, -TB * Math.max(-3, Math.min(3, q0.M / (q0.M - q1.M)))); return { V: d.V * Math.sqrt(q.k), pull: q.k * q.T }; };
    const Q = [at(d.a - dg), at(d.a), at(d.a + dg)], c1 = (v) => (v(Q[2]) - v(Q[0])) / 2, c2 = (v) => (v(Q[2]) + v(Q[0])) / 2 - v(Q[1]), P = (q) => q.pull, V = (q) => q.V, u = c2(P) > 0 ? Math.max(-2, Math.min(2, (-LIFT * W * dg - c1(P)) / (2 * c2(P)))) : 0;
    return { V: Q[1].V + c1(V) * u + c2(V) * u * u, pull: Q[1].pull + c1(P) * u + c2(P) * u * u, a: d.a + u * dg };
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
  return { make: make, pack: pack, exposed: exposed, BARE: BARE, trim: trim, level: level, cruise: cruise, front: front, LIFT: LIFT, design: design, last: last, view: view, start: start, bodyToWorld: bodyToWorld, blocks: blocks, groupsOf: groupsOf, held: held, FS: FS, PV: PV, PH: PH, NONE: NONE };
})();
