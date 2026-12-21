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
  function stallByZone(L, St) { // build 166, a plane of hulls (proc/grown.js's zones). The lattice takes a flat surface's stall onset from the aspect ratio of the design's whole wing
    // (proc/lattice.js: "horizontal surfaces count as one wing"). A design that grows from one hull to several has a far wider wing than its first plane, so its first plane stalled
    // at the wide wing's angle: 13.6 degrees for three hulls, where the one hull's own wing gives 18.0, and the start plane lost a tenth of its lift at its trim. Until the step takes
    // the stall onset of the plane as it stands (that changes the data that its kernels read: rule 14.4), each flat panel keeps the stall onset of the plane that it comes to: the
    // aspect ratio of the flat surfaces of its own zone, of the zone across the middle line from it, and of the zones nearer to the middle. So the first hull's plane flies as the
    // one hull does, and each wider plane's new panels stall a little earlier. The inner panels of a grown plane then stall later than the whole wing's rule says
    const Z = FBF.grown.zones(St); if (!Z) return;
    const m = L.model, P = m.panels, N = P.length, K = Z.K, zone = new Int8Array(N).fill(-1), pl = PHYS.plate, x0 = new Float64Array(K).fill(Infinity), x1 = new Float64Array(K).fill(-Infinity), ar = new Float64Array(K), al = new Float64Array(K);
    for (let k = 0; k < N; k++) { const p = P[k]; if (Math.abs(m.surfaces[p.surf].n[2]) < 0.7) continue;
      let own = -1, wing = false, xm = 0; for (let c = 0; c < 4; c++) { const j = L.host[k * 4 + c], h = Z.own[j]; if (Z.wing[j]) wing = true; else if (h >= 0 && (own < 0 || Math.abs(St.hullX[h]) > Math.abs(St.hullX[own]))) own = h; xm += 0.25 * St.pos[j * 4]; }
      zone[k] = wing || own < 0 ? Z.zoneOf(xm) : own; // a wing's panel by its place along the span, and a tail's panel with the outer of its corners' hulls: it comes with its last corner (build 171: the one tailplane's
      // line between two hulls' parts comes with the inner hull, and a panel took the hull of its last corner in the square's order, so a panel and its mirror took different hulls)
      for (const q of p.corners) { x0[zone[k]] = Math.min(x0[zone[k]], q[0]); x1[zone[k]] = Math.max(x1[zone[k]], q[0]); } ar[zone[k]] += p.area; }
    const hx = St.hullX; for (let k = 0; k < K; k++) { let a = 0, lo = Infinity, hi = -Infinity; for (let t = 0; t < K; t++) if (Math.abs(hx[t]) <= Math.abs(hx[k]) + 1e-4) { a += ar[t]; lo = Math.min(lo, x0[t]); hi = Math.max(hi, x1[t]); } al[k] = (pl.stallBase + pl.stallLowAR * Math.exp(-(a > 0 ? (hi - lo) * (hi - lo) / a : 1) / pl.stallARScale)) * FBF.D2R; } // (a hull's zone and the zone across the middle line from it count as one plane: the whole plane stays the same on both sides)
    for (let k = 0; k < N; k++) if (zone[k] >= 0) P[k].alphaS = al[zone[k]];
    L.stall = Array.from(al);
  }
  function make(B, St) { // B: the build (proc/grow.js); St: its live structure (proc/frame.js)
    const L = FBF.lattice.make(B, St), m = L.model, N = L.N, P = m.panels, n = St.n, rho = PHYS.air.rho;
    if (St.hullX && St.hullX.length > 1) stallByZone(L, St); // build 166: a plane of hulls
    const inv = new Float64Array(N * N), e = new Float64Array(N), col = new Float64Array(N), self = new Float64Array(N);
    for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col); for (let i = 0; i < N; i++) inv[i * N + k] = col[i]; self[k] = col[k]; } // the solved form, a column a solve; self: its diagonal, a panel's circulation for a unit of its own normal wash
    const mx = new Float32Array(Math.max(4, N * N * 4)), inv32 = new Float32Array(Math.max(4, N * N)); // inv32: the design's solved form alone, for the way home (build 136: lost paper changes mx's)
    for (let i = 0; i < N * N; i++) { mx[i * 4] = m.Wx[i]; mx[i * 4 + 1] = m.Wy[i]; mx[i * 4 + 2] = m.Wz[i]; mx[i * 4 + 3] = inv[i]; inv32[i] = inv[i]; }
    const lists = []; for (let j = 0; j < n; j++) lists.push({ p: [], s: [], c: [] });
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
      put(3, p.C[0], p.C[1], p.C[2], p.area); put(4, p.M[0], p.M[1], p.M[2], p.chord); put(5, p.Pc[0], p.Pc[1], p.Pc[2], p.cosL); put(6, p.l[0], p.l[1], p.l[2], p.fill); put(7, p.e1[0], p.e1[1], p.e1[2], p.alphaS);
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
      for (const q of l.s) { u[en * 4] = q[0]; u[en * 4 + 1] = q[1]; f[en * 4 + 2] = q[2]; en++; }
      for (const q of l.c) { u[en * 4] = q; en++; }
    }
    covers.forEach((c, t) => { const o = (off.C + 2 * t) * 4; for (let i = 0; i < 4; i++) u[o + i] = c.j[i]; f[o + 4] = c.area; f[o + 5] = c.chord; u[o + 6] = c.s; }); // and its square (build 136)
    { const at = []; let o = off.T + pj.length; for (const kl of ks) { at.push(o); for (const k of kl) u[(o++) * 4] = k; } pj.forEach((e, t) => { const q = (off.T + t) * 4; u[q] = e[0]; u[q + 1] = ks.length ? at[e[1]] : 0; u[q + 2] = ks.length ? ks[e[1]].length : 0; f[q + 3] = St.propX ? St.propX[e[1]] : 0; }); } // build 166: each prop's joint, and its band spar; build 167: w the prop's place along the span (m), for its share of the pull
    const none = new Uint32Array(St.nS + St.nQ), whole = new Float64Array(St.nQ); for (let q = 0; q < St.nQ; q++) whole[q] = FBF.energy.share(St, none, St.nS + 2 * q) + FBF.energy.share(St, none, St.nS + 2 * q + 1); // a square's two ties' shares whole
    const Air = { L: L, N: N, nC: covers.length, nP: pj.length, ast: f, mx: mx, inv: inv32, inv64: inv, off: off, self: self, PV: PV, fill0: Float64Array.from(P.map((p) => p.fill)), whole: whole };
    Air.design = { mx: mx, agr: new Uint32Array(2 * N + 2), ael: new Uint32Array(N), m: 0, groups: 1 }; // the design's lattice: one group (the plane's, label 0) with every panel, and no other
    return Air;
  }
  const NONE = 0xFFFFFFFF;
  function held(Air, St, mrk, q) { return (FBF.energy.share(St, mrk, St.nS + 2 * q) + FBF.energy.share(St, mrk, St.nS + 2 * q + 1)) / Air.whole[q]; } // the share of square q's paper that still holds (frame.wgsl's paperOn)
  function* blocks(Air, St, rec) { // build 145: each body's own lattice from a read's record (proc/stands.js's record: the marks, each joint's piece, the plane). A panel is in its piece's group
    // when its four joints lie on one piece that is still in the step (build 153) and its paper holds; any other panel is left out (NONE). A group's solved form is the inverse of the design's lattice matrix on its panels:
    // from the design's solved form S less the other panels R (S_PP - S_PR S_RR^-1 S_RP) where R is the smaller set, else from the lattice's matrix on the group (A_PP^-1). Both are exact, and
    // the set's sizes alone choose the way, so the same record gives the same numbers. Returns mx (the design's wash, and each group's solved form, 0 between two groups), agr (the GPU's
    // table, particle/frame.wgsl's agr: each panel's group, the act's plane, the count of the other groups, and their labels), ael (the panels left out, in their order: places 1 to m, the
    // others 0), m, and the count of groups
    const N = Air.N, grp = groupsOf(Air, St, rec), by = new Map();
    for (let k = 0; k < N; k++) if (grp[k] !== NONE) { if (!by.has(grp[k])) by.set(grp[k], []); by.get(grp[k]).push(k); }
    const mx = Float32Array.from(Air.mx); noSolve(mx, N);
    yield 'groups';
    for (const g of Array.from(by.keys()).sort((a, b) => a - b)) {
      const P = by.get(g), R = others(N, P);
      if (R.length < P.length) yield* schur(Air.inv64, N, P, R, mx); else yield* direct(Air.L.model.A, N, P, mx);
    }
    const ael = new Uint32Array(N); let m = 0; for (let k = 0; k < N; k++) if (grp[k] === NONE) ael[k] = ++m;
    const agr = new Uint32Array(2 * N + 2), labs = Array.from(by.keys()).filter((g) => g !== rec.main).sort((a, b) => a - b); agr.set(grp); agr[N + 1] = labs.length; agr.set(labs, N + 2); // the groups other than the plane's, whose pieces need their own frames (airM)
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
    const v = Object.assign({}, m, { panels: panels, b: new Float64Array(N), G: new Float64Array(N), ws: new Float64Array(N), T: new Float64Array(m.nStrips), Ns: new Float64Array(m.nStrips), KJ: new Float64Array(3 * N), pn: new Float64Array(N), pf: new Float64Array(3 * N), nrm: panels.map((p) => p.n), Rmap: new Map(), dk: null });
    FBF.lattice.deadPanels({ model: v, fillCov: cov });
    const dead = new Array(m.sticks.length).fill(true); for (let k = 0; k < St.nS; k++) if (built[St.lnk[k * 4]] && built[St.lnk[k * 4 + 1]]) dead[St.from[k]] = false; v.dead = dead;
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
  function design(Air, St) { // build 169: the design's own level flight with flat strips, on every prop's pull (level), or its glide with no prop (trim): the one flight of the design, for the
    // trim's reference (proc/trim.js's ref) and the props' match (proc/main.js's plant). A design with a crew level (proc/grown.js) flies it at that level, its last: the parts that leave at
    // that level (the first hull's web) are not there. Build 168's whole plane at the crew level trimmed with its strips at 2.6e-4 rad, since the reference still flew the web
    if (Air._design) return Air._design;
    const zs = []; for (const fr of St.props || []) for (const j of fr) zs.push(St.pos[j * 4 + 2]);
    let W = St.mass * PHYS.g, o = { cg: [0, 0, 0], zs: zs };
    if (St.crew) { const b = FBF.grown.whole(St), im = FBF.grown.image(St, b); W = im.M * PHYS.g; o = { model: view(Air, St, im.built, im.mrk).model, cg: im.c, zs: zs }; } // (build 174: the view takes the image's own joints, so the parts that leave at a level fly no drag. With the whole frame's joints the first hull's side wheels' wires flew their drag in the reference, and the whole plane trimmed its strips at 3.0e-3 rad)
    const t = zs.length ? level(Air.L, W, o) : trim(Air.L, W, o);
    return (Air._design = zs.length ? { a: t.a, V: t.V, gam: 0, pull: t.pull } : { a: t.a, V: t.V, gam: t.gam, pull: 0 });
  }
  function start(A, St, Wd, o) { // a cruise's start (Tony's call A, 2026-12-11, and his note at build 132): the plane at its rigid trim, its balance point Wd.W.cruise m over the ground above home, along the throws'
    // direction (+y). The shift is a single-precision number, as the step's inputs carry it, so the CPU and the GPU set the same places. o (build 156): the plane as built, with its mass o.M (trim's o)
    const T = trim(A.L, (o ? o.M : St.mass) * PHYS.g, o || undefined), th = T.a + T.gam; // the pose: a turn about x by the attack and the path angle together
    return { v: [0, T.V * Math.cos(T.gam), T.V * Math.sin(T.gam)], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, Math.fround(Wd.ground + Wd.W.cruise)], trim: T };
  }
  return { make: make, trim: trim, level: level, design: design, view: view, start: start, bodyToWorld: bodyToWorld, blocks: blocks, groupsOf: groupsOf, held: held, PV: PV, PH: PH, NONE: NONE };
})();
