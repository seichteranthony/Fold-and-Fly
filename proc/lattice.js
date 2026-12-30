// The air on the paper (spec 6). Build 94's vortex lattice, ported as it is: the horseshoes, the LU factor and solve, the solved form's dead panels, the model
// and the air (flight.js lines 353 to 434 and 436 to 576), with the cells, the surfaces and the sticks' drag of a build (lines 2446 to 2497).
// One change, the port map's: a matchstick plane's mesh has one panel for each lifting paper square, so a panel's corners are its square's joints, and its
// normal, its speed and its force come from them and go to them at each step (hosts, live). Build 94 laid strips across each surface (15 mm wide, 8 at
// most, coarser past the budget), so a panel lay across squares and leaned on the joints of one. Build-time code: it makes new arrays, and no step calls it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lattice = (function () {
  'use strict';
  const PHYS = FBF.PHYS, V3 = FBF.vec, add = V3.add, sub = V3.sub, mul = V3.mul, dot = V3.dot, cross = V3.cross, len = V3.len, norm = V3.norm, lerp = V3.lerp, mv = V3.mv, rotm = V3.rotm;
  const DEBUG = { noSuction: false, noLegCore: false }; // noSuction: vortex lift off; noLegCore: the build 81 wake-leg core off; for comparison runs
  const FOUR_PI = 4 * Math.PI;
  const CORE2 = 0.0005 * 0.0005; // vortex core radius 0.5 mm, about the paper boundary layer
  function segInd(P, A, B, out, s) { // unit vortex segment A->B, induced velocity at P, scaled by s
    const r1x = P[0] - A[0], r1y = P[1] - A[1], r1z = P[2] - A[2], r2x = P[0] - B[0], r2y = P[1] - B[1], r2z = P[2] - B[2];
    const cx = r1y * r2z - r1z * r2y, cy = r1z * r2x - r1x * r2z, cz = r1x * r2y - r1y * r2x, c2 = cx * cx + cy * cy + cz * cz;
    const r0x = B[0] - A[0], r0y = B[1] - A[1], r0z = B[2] - A[2], r02 = r0x * r0x + r0y * r0y + r0z * r0z;
    if (c2 < 1e-12 * r02 + 1e-24) return;
    const l1 = Math.sqrt(r1x * r1x + r1y * r1y + r1z * r1z), l2 = Math.sqrt(r2x * r2x + r2y * r2y + r2z * r2z);
    const k = s * (r0x * (r1x / l1 - r2x / l2) + r0y * (r1y / l1 - r2y / l2) + r0z * (r1z / l1 - r2z / l2)) / (FOUR_PI * (c2 + CORE2 * r02));
    out[0] += k * cx; out[1] += k * cy; out[2] += k * cz;
  }
  function semiInd(P, A, d, out, s, core2, from) { // unit vortex from A to infinity along unit d, scaled by s; core2: a wider core's square, for points more than from (m) down the leg
    const r1x = P[0] - A[0], r1y = P[1] - A[1], r1z = P[2] - A[2];
    const cx = d[1] * r1z - d[2] * r1y, cy = d[2] * r1x - d[0] * r1z, cz = d[0] * r1y - d[1] * r1x, c2 = cx * cx + cy * cy + cz * cz;
    if (c2 < 1e-14) return;
    const l1 = Math.sqrt(r1x * r1x + r1y * r1y + r1z * r1z), along = d[0] * r1x + d[1] * r1y + d[2] * r1z;
    const k = s * (1 + along / l1) / (FOUR_PI * (c2 + (core2 && along > from ? core2 : CORE2)));
    out[0] += k * cx; out[1] += k * cy; out[2] += k * cz;
  }
  /*
    Trailing legs run aft along the chord direction of their own surface. They follow the strip edges,
    so no leg ever passes through a control point of its own surface, whatever angle the surfaces meet at.
  */
  /* On a matchstick plane a trailing leg stands for the sheet of wake one strip wide behind it, so where it passes another surface
     behind its own strip (in the wake, more than a chord down the leg) it acts with a core half its strip wide (build 81: the edge leg of a wing panel that ended at a boom ran through the fin there, and
     the fin felt a false forward push of 276 mN). On its own surface the leg keeps the paper's core, so each surface solves as before.
     Where two surfaces of one wing meet at a break, their legs start at the same points: those legs run one way, and each surface takes
     the other's as its own, so they cancel to the step in circulation as legs within one surface do. */
  function horseshoe(P, p, out, legCore2, sEval) { // sEval: the surface P lies on; a leg it shares across a break acts on it as its own
    out[0] = out[1] = out[2] = 0;
    const ca = legCore2 && !(p.shareA && p.shareA.has(sEval)) ? legCore2 : 0, cb = legCore2 && !(p.shareB && p.shareB.has(sEval)) ? legCore2 : 0;
    semiInd(P, p.Qa, p.wakeA || p.wake, out, -1, ca, p.chord); segInd(P, p.Qa, p.Qb, out, 1); semiInd(P, p.Qb, p.wakeB || p.wake, out, 1, cb, p.chord);
  }
  /* Jobs (build 86, perf step P3): work too big for one frame is a generator that yields between slices. drain() runs one to
     its end at once, so the same code serves a test, a build view, and a job that a frame runs a slice at a time. */
  function luDecompose(A, N) { // build 94's luDecomposeGen, each pivot's work in a plain function (luStep)
    const a = Float64Array.from(A), piv = new Int32Array(N); for (let i = 0; i < N; i++) piv[i] = i;
    for (let k = 0; k < N; k++) luStep(a, piv, N, k); return { a: a, piv: piv, N: N };
  }
  function luStep(a, piv, N, k) { // pivot k: the largest entry of its column below it to its row, then the rows below it less their multiples of it
    let p = k, mx = Math.abs(a[k * N + k]);
    for (let i = k + 1; i < N; i++) { const v = Math.abs(a[i * N + k]); if (v > mx) { mx = v; p = i; } }
    if (p !== k) { for (let j = 0; j < N; j++) { const t = a[k * N + j]; a[k * N + j] = a[p * N + j]; a[p * N + j] = t; } const t = piv[k]; piv[k] = piv[p]; piv[p] = t; }
    const d = a[k * N + k];
    if (Math.abs(d) < 1e-300) return;
    for (let i = k + 1; i < N; i++) { const f = a[i * N + k] / d; a[i * N + k] = f; if (f !== 0) for (let j = k + 1; j < N; j++) a[i * N + j] -= f * a[k * N + j]; }
  }
  function luSolve(lu, b, x) {
    const a = lu.a, piv = lu.piv, N = lu.N;
    for (let i = 0; i < N; i++) x[i] = b[piv[i]];
    for (let i = 0; i < N; i++) { let s = x[i]; for (let j = 0; j < i; j++) s -= a[i * N + j] * x[j]; x[i] = s; }
    for (let i = N - 1; i >= 0; i--) { let s = x[i]; for (let j = i + 1; j < N; j++) s -= a[i * N + j] * x[j]; x[i] = s / a[i * N + i]; }
    return x;
  }
  /* The lattice's solved form (build 92, additive step 2). S is the inverse of the full lattice's influence matrix; its column for a
     panel is one solve with the factors the lattice already keeps, worked out the first time that panel loses its last paper and kept
     from then on. When paper is lost, each lattice panel with no paper left (the dead set D) leaves the solve exactly, with nothing
     solved again: the live panels L solve to G_L = y_L - S_LD S_DD^-1 y_D, where y solves the full lattice with no flow asked of the
     dead panels, and G_D = 0. Only S_DD, a block as small as D, is factored when D changes. A panel with some paper left keeps its
     share of the flow (its fill), as before. */
  function deadSolve(m, G) {
    const dk = m.dk, k = dk.length, N = m.N, S = m.dS, y = m.dz, z = m.dz2;
    for (let t = 0; t < k; t++) y[t] = G[dk[t]];
    luSolve(m.dLU, y, z);
    for (let t = 0; t < k; t++) { const c = S[t], w = z[t]; if (w !== 0) for (let i = 0; i < N; i++) G[i] -= c[i] * w; }
    for (let t = 0; t < k; t++) G[dk[t]] = 0;
  }
  function deadPanels(P) { // the dead set, its columns of the solved form, and the block S_DD, factored (build 92)
    const m = P.model, ps = m.panels, N = m.N, dk = [];
    if (P.fillCov) for (let k = 0; k < N; k++) if (ps[k].fill === 0 && P.fillCov[k]) dk.push(k);
    m.lc = null; if (!dk.length) { m.dk = null; return; }
    const L = m.keep.last, same = L !== null && L.dk.length === dk.length && dk.every((v, t) => v === L.dk[t]); if (same) { m.dk = L.dk; m.lc = L.lc; m.dLU = L.dLU; m.dz = L.dz; m.dz2 = L.dz2; m.dS = L.dS; return; } const done = () => { m.keep.last = { dk: m.dk, lc: m.lc, dLU: m.dLU, dz: m.dz, dz2: m.dz2, dS: m.dS }; }; // build 348: the auto trim solves again and again for a plane with the same panels, and each time its view factored the same block anew: 4 to 10 ms in one piece in the lab, so a late picture on a phone. The last block stays with the design
    if (2 * dk.length > N) { // build 224: fewer panels stand than are gone, so their own block of the matrix is the smaller one. It is factored by itself and gives the same flow to rounding, and a call then solves that block alone
      const out = new Uint8Array(N); for (const j of dk) out[j] = 1; const on = []; for (let i = 0; i < N; i++) if (!out[i]) on.push(i);
      const n = on.length, Q = new Float64Array(n * n); for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) Q[a * n + c] = m.A[on[a] * N + on[c]];
      m.lc = { lu: luDecompose(Q, n), on: Int32Array.from(on), b: new Float64Array(n), x: new Float64Array(n) }; m.dk = Int32Array.from(dk); done(); return;
    }
    const k = dk.length, M = new Float64Array(k * k), cols = dk.map((j) => { let c = m.S.get(j); if (!c) { const e = new Float64Array(N); e[j] = 1; c = luSolve(m.lu, e, new Float64Array(N)); m.S.set(j, c); } return c; }); // a column the first time its panel dies
    for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) M[a * k + c] = cols[c][dk[a]];
    m.dLU = luDecompose(M, k); m.dz = new Float64Array(k); m.dz2 = new Float64Array(k); m.dS = cols; m.dk = Int32Array.from(dk); done();
  }
  // ---- a build's paper, as build 94 reads it (buildSticksGen, buildCellsGen, mergeCellsGen, without their jobs' yields) ----
  const quadArea = (q) => 0.5 * len(cross(sub(q[2], q[0]), sub(q[3], q[1])));
  const centroid = (q) => mul(q.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / q.length);
  function sticksOf(B, cg) { // each stick's drag: at its middle, across its length; a stick along a paper edge, and a brace, takes the faired coefficient (Tony, build 72)
    const edge = new Set();
    for (const sk of B.skins) if (FBF.frame.skinCorners(B, sk)) for (const id of sk.sticks) edge.add(id);
    return B.sticks.map((s) => { const L = len(sub(s.b, s.a)); return { mid: sub(mul(add(s.a, s.b), 0.5), cg), d: L > 1e-9 ? mul(sub(s.b, s.a), 1 / L) : [0, 1, 0], L: L, w: s.wire ? PHYS.build.gear.wire : PHYS.build.stick.width, cd: edge.has(s.id) || s.brace ? PHYS.build.stick.cdEdge : PHYS.build.stick.cd }; });
  }
  function cellsOf(B, cg) { // each papered loop as a flat cell about the airframe's origin (cg): flat cells face up, upright cells face right. k: its place in B.skins
    const cells = [], byId = new Map(B.sticks.map((s) => [s.id, s]));
    B.skins.forEach((sk, k) => {
      const q = FBF.frame.skinCorners(B, sk);
      if (!q) return;
      const Q = q.map((p) => sub(p, cg));
      let n = cross(sub(Q[2], Q[0]), sub(Q[3], Q[1]));
      if (len(n) < 1e-12) return;
      n = norm(n);
      if (Math.abs(n[2]) >= 0.7 ? n[2] < 0 : n[0] < 0) n = mul(n, -1);
      cells.push({ id: sk.id, k: k, Q: Q, qa: q, n: n, cen: centroid(Q), area: quadArea(q), ids: sk.sticks, cover: sk.sticks.every((id) => { const s = byId.get(id); return s && (s.truss || s.hull); }) });
    });
    return cells;
  }
  /* Cells in one plane that share a stick lift as one surface.
     A matchstick leading edge is round, so the flow stays on it and keeps its suction: no vortex lift, unlike paper's sharp folds. */
  function mergeCells(cells) {
    const par = cells.map((c, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
      const a = cells[i], b = cells[j];
      if (dot(a.n, b.n) < 0.9986 || Math.abs(dot(sub(b.cen, a.cen), a.n)) > 0.0015 || !(a.ids.some((id) => b.ids.indexOf(id) >= 0) || a.Q.some((p) => b.Q.some((q) => len(sub(p, q)) < PHYS.build.joint)))) continue; // they share a stick, or a corner (a checkerboard of paper, build 74)
      par[find(j)] = find(i);
    }
    const groups = new Map();
    cells.forEach((c, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(c); });
    const out = [];
    for (const g of groups.values()) {
      let area = 0, nn = [0, 0, 0], c0 = [0, 0, 0];
      for (const c of g) { area += c.area; nn = add(nn, mul(c.n, c.area)); c0 = add(c0, mul(c.cen, c.area)); }
      const n = norm(nn);
      c0 = mul(c0, 1 / area);
      let e1 = sub([0, 1, 0], mul(n, n[1]));
      if (len(e1) < 1e-6) continue;
      e1 = norm(e1);
      const e2 = cross(n, e1);
      let y0 = Infinity, y1 = -Infinity;
      for (const c of g) { c.uv = c.Q.map((p) => [dot(sub(p, c0), e1), dot(sub(p, c0), e2)]); for (const p of c.Q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }
      out.push({ name: 'skin ' + g.map((c) => c.id).join('+'), n: n, e1: e1, e2: e2, c0: c0, polys: g.map((c) => c.uv), control: null, area: area, roundLE: true, cells: g, y0: y0, y1: y1 });
    }
    return out;
  }
  // ---- the mesh: one panel for each lifting square (new) ----
  // A surface's squares stand in columns along its chord (e1). Each column is a strip, and each square a panel, with build 94's places on it (meshSurface's quad): the bound
  // vortex on its quarter chord from side a (the lower w) to side b, the control point at three quarters, and legs that trail along -e1. A strip's chord is the column's.
  function mesh(surfs, nu, nw) { // nu, nw: panels a square along the chord and across it (1 and 1; more only for a study of the mesh)
    const out = [], spans = []; nu = nu || 1; nw = nw || 1;
    surfs.forEach((s, si) => {
      const upright = Math.abs(s.n[2]) < 0.7;
      let wmin = Infinity, wmax = -Infinity;
      for (const P of s.polys) for (const p of P) { if (p[1] < wmin) wmin = p[1]; if (p[1] > wmax) wmax = p[1]; }
      spans.push(wmax - wmin);
      const cs = s.cells.map((c) => { // a square's corners by side, each side's leading corner (the greater u) first
        const o = [0, 1, 2, 3].sort((i, j) => c.uv[i][1] - c.uv[j][1]), a = o.slice(0, 2).sort((i, j) => c.uv[j][0] - c.uv[i][0]), b = o.slice(2).sort((i, j) => c.uv[j][0] - c.uv[i][0]);
        return { c: c, a: a, b: b, w: 0.25 * (c.uv[0][1] + c.uv[1][1] + c.uv[2][1] + c.uv[3][1]), u: 0.25 * (c.uv[0][0] + c.uv[1][0] + c.uv[2][0] + c.uv[3][0]), width: 0.5 * (c.uv[b[0]][1] + c.uv[b[1]][1] - c.uv[a[0]][1] - c.uv[a[1]][1]) };
      }).sort((x, y) => x.w - y.w);
      const cols = []; // the squares whose middles lie within half a square's width of the column's first
      for (const q of cs) { const col = cols.length ? cols[cols.length - 1] : null; if (col && q.w - col[0].w < 0.5 * col[0].width) col.push(q); else cols.push([q]); }
      cols.forEach((col, i) => {
        col.sort((x, y) => y.u - x.u); // from the leading edge back
        let leA = -Infinity, teA = Infinity, leB = -Infinity, teB = Infinity;
        for (const q of col) { const uv = q.c.uv; leA = Math.max(leA, uv[q.a[0]][0]); teA = Math.min(teA, uv[q.a[1]][0]); leB = Math.max(leB, uv[q.b[0]][0]); teB = Math.min(teB, uv[q.b[1]][0]); }
        const f = col[0], wA = f.c.uv[f.a[0]][1], wB = f.c.uv[f.b[0]][1];
        const chord = 0.5 * ((leA - teA) + (leB - teB)), cosL = Math.abs(wB - wA) / Math.max(1e-12, Math.hypot(leB - leA, wB - wA)); // the cosine of the leading edge's sweep
        col.forEach((q, j) => {
          const Q = q.c.Q, at = (fu, fw) => lerp(lerp(Q[q.a[0]], Q[q.a[1]], fu), lerp(Q[q.b[0]], Q[q.b[1]], fu), fw); // a point of the square: fu from its leading edge back, fw from side a to side b
          for (let iw = 0; iw < nw; iw++) for (let iu = 0; iu < nu; iu++) {
            const la = at(iu / nu, iw / nw), ta = at((iu + 1) / nu, iw / nw), lb = at(iu / nu, (iw + 1) / nw), tb = at((iu + 1) / nu, (iw + 1) / nw), Qa = lerp(la, ta, 0.25), Qb = lerp(lb, tb, 0.25);
            out.push({
              surf: si, Qa: Qa, Qb: Qb, l: sub(Qb, Qa), M: mul(add(Qa, Qb), 0.5), wake: mul(s.e1, -1),
              C: mul(add(lerp(la, ta, 0.75), lerp(lb, tb, 0.75)), 0.5), Pc: mul(add(add(la, ta), add(lb, tb)), 0.25), n: s.n, area: q.c.area / (nu * nw),
              chord: Math.max(1e-3, chord), control: null, corners: [la, lb, tb, ta],
              strip: i * nw + iw, front: j === 0 && iu === 0 && !upright, roundLE: !!s.roundLE, cosL: cosL, e1: s.e1, fill: 1,
              alphaS: 0, alphaW: 0, legCore2: 0, wakeA: null, wakeB: null, shareA: null, shareB: null, gs: 0, bow: 0, rub: 1, // set by the model: here so every panel has one shape (build 86)
              cell: q.c
            });
          }
        });
      });
    });
    return { panels: out, spans: spans };
  }
  // ---- the model: build 94's buildModelGen after its mesh ----
  function model(surfaces, panels, controls, sticks, spans) { // spans: each surface's reach across its strips (build 94's meshes[si].span)
    // stall onset from aspect ratio: horizontal surfaces count as one wing, upright ones stand alone
    let xmin = Infinity, xmax = -Infinity, ah = 0;
    surfaces.forEach((s, si) => {
      if (Math.abs(s.n[2]) < 0.7) return;
      for (const p of panels) if (p.surf === si) for (const c of p.corners) { xmin = Math.min(xmin, c[0]); xmax = Math.max(xmax, c[0]); }
      for (const p of panels) if (p.surf === si) ah += p.area;
    });
    const arWing = ah > 0 ? (xmax - xmin) * (xmax - xmin) / ah : 1;
    surfaces.forEach((s, si) => {
      let a = 0; for (const p of panels) if (p.surf === si) a += p.area;
      s.aspect = Math.abs(s.n[2]) >= 0.7 ? arWing : spans[si] * spans[si] / Math.max(a, 1e-9);
      s.alphaS = (PHYS.plate.stallBase + PHYS.plate.stallLowAR * Math.exp(-s.aspect / PHYS.plate.stallARScale)) * FBF.D2R;
    });
    for (const p of panels) { p.alphaS = surfaces[p.surf].alphaS; p.alphaW = PHYS.plate.stallWidth * FBF.D2R; p.legCore2 = 0.25 * dot(p.l, p.l); } // a leg's sheet core: half its strip wide
    if (sticks) { // legs that start at one point on surfaces that meet at a break: one direction, and each surface's own
      const at = new Map(), kq = (q) => Math.round(q[0] * 2000) + ',' + Math.round(q[1] * 2000) + ',' + Math.round(q[2] * 2000);
      for (const p of panels) for (const e of ['A', 'B']) { const k = kq(e === 'A' ? p.Qa : p.Qb); if (!at.has(k)) at.set(k, []); at.get(k).push([p, e]); }
      for (const list of at.values()) { const ss = new Set(list.map((x) => x[0].surf)); if (ss.size < 2) continue; let d = [0, 0, 0]; for (const x of list) d = add(d, x[0].wake); d = norm(d); for (const x of list) { x[0]['wake' + x[1]] = d; x[0]['share' + x[1]] = ss; } }
    }
    const sid = new Map();
    for (const p of panels) { const k = p.surf + ':' + p.strip; if (!sid.has(k)) sid.set(k, sid.size); p.gs = sid.get(k); }
    const N = panels.length, A = new Float64Array(N * N), Wx = new Float64Array(N * N), Wy = new Float64Array(N * N), Wz = new Float64Array(N * N), t = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const Ci = panels[i].C, ni = panels[i].n, Mi = panels[i].M;
      for (let j = 0; j < N; j++) {
        const lc = sticks && !DEBUG.noLegCore && panels[j].surf !== panels[i].surf ? panels[j].legCore2 : 0, si = panels[i].surf; // another surface's wake leg: its sheet's core
        horseshoe(Ci, panels[j], t, lc, si); A[i * N + j] = t[0] * ni[0] + t[1] * ni[1] + t[2] * ni[2];
        horseshoe(Mi, panels[j], t, lc, si); Wx[i * N + j] = t[0]; Wy[i * N + j] = t[1]; Wz[i * N + j] = t[2];
      }
    }
    const lu = luDecompose(A, N);
    return { keep: { last: null }, geo: geoOf({ panels: panels }), sk: null, ws: new Float64Array(N), Rmap: new Map(), cover: null, dead: null, deadSkin: null, S: new Map(), dk: null, lc: null, gw: null, nz: null, dS: null, dLU: null, dz: null, dz2: null, pend: null, // filled in later, but here from the start, so every model has one shape (build 86); S, dk...: the solved form's columns, and the panels with no paper left (build 92); pend: on the live structure, the panels with no paper left that still wait to leave the solve (build 136)
      pn: new Float64Array(N), pf: sticks ? new Float64Array(3 * N) : null, sticks: sticks || null, surfaces: surfaces, panels: panels, N: N, lu: lu, A: A, Wx: Wx, Wy: Wy, Wz: Wz, controls: controls || {}, arWing: arWing,
      b: new Float64Array(N), G: new Float64Array(N), nrm: panels.map((p) => p.n), nStrips: sid.size,
      T: new Float64Array(sid.size), Ns: new Float64Array(sid.size), KJ: new Float64Array(3 * N) };
  }
  /*
    Aerodynamic force and moment about the CG, in body axes.
    vb: CG velocity, wb: body rates, windB: air velocity (all body axes). defl: radians per control.
  */
  // Build 348 (Tony, 2026-12-29, 19:57: "some stiff is first pass and needs optimization stuff more than cut."): the same air in half of the time or less, and with no garbage. The auto trim (proc/trim.js) makes some 20 calls a solve on the page's own thread. Up to build 344 each call took 1 ms in the lab and left 300 KB of small
  // arrays, so the browser stopped the page now and then to clear them. What a call reads of the design lies in typed arrays now (geoOf, sticksIn), four rows of a matrix go at once (their sums run side by side, each in its own order), and Math.sqrt takes the place of Math.hypot, which is slow. The answers are the same to 1e-12 of their size
  function geoOf(model) { // each panel's places and sizes, which no view of the lattice changes: its control point, its middle, its bound vortex's middle, that vortex, its strip's chord direction (3 numbers each), then its area, chord, stall width and leading edge
    const P = model.panels, N = P.length, at = (f) => { const a = new Float64Array(3 * N); for (let k = 0; k < N; k++) { const v = f(P[k]); a[3 * k] = v[0]; a[3 * k + 1] = v[1]; a[3 * k + 2] = v[2]; } return a; }, one = (f) => Float64Array.from(P, f);
    return { C: at((p) => p.C), Pc: at((p) => p.Pc), M: at((p) => p.M), l: at((p) => p.l), e1: at((p) => p.e1), area: one((p) => p.area), chord: one((p) => p.chord), wide: one((p) => p.alphaW), edge: one((p) => Math.max(p.cosL, 0.15)) };
  }
  function sticksIn(model) { // the sticks' and the covering squares' numbers, made anew when a view has other lists of them: 7 a stick (its middle, its direction, its drag's factor), 8 a cover (its middle, its normal, its area, its chord)
    const S = model.sticks || [], V = model.cover || [], a = new Float64Array(7 * S.length), c = new Float64Array(8 * V.length); let n = 0, m = 0;
    for (let i = 0; i < S.length; i++) { if (model.dead && model.dead[i]) continue; const q = S[i], o = 7 * n++; for (let t = 0; t < 3; t++) { a[o + t] = q.mid[t]; a[o + 3 + t] = q.d[t]; } a[o + 6] = q.cd * q.w * q.L; }
    for (const q of V) { if (model.deadSkin && q.k >= 0 && model.deadSkin[q.k]) continue; const o = 8 * m++; for (let t = 0; t < 3; t++) { c[o + t] = q.c[t]; c[o + 3 + t] = q.n[t]; } c[o + 6] = q.area * (q.rub || 1); c[o + 7] = q.chord; }
    return { of: model.sticks, and: model.cover, n: n, a: a, m: m, c: c };
  }
  function solve4(lu, b, x) { // luSolve with four rows at once
    const N = lu.N, a = lu.a, piv = lu.piv; for (let i = 0; i < N; i++) x[i] = b[piv[i]]; let i = 0;
    for (; i + 3 < N; i += 4) { const r0 = i * N, r1 = r0 + N, r2 = r1 + N, r3 = r2 + N; let s0 = x[i], s1 = x[i + 1], s2 = x[i + 2], s3 = x[i + 3]; for (let j = 0; j < i; j++) { const v = x[j]; s0 -= a[r0 + j] * v; s1 -= a[r1 + j] * v; s2 -= a[r2 + j] * v; s3 -= a[r3 + j] * v; }
      s1 -= a[r1 + i] * s0; s2 -= a[r2 + i] * s0; s2 -= a[r2 + i + 1] * s1; s3 -= a[r3 + i] * s0; s3 -= a[r3 + i + 1] * s1; s3 -= a[r3 + i + 2] * s2; x[i] = s0; x[i + 1] = s1; x[i + 2] = s2; x[i + 3] = s3; }
    for (; i < N; i++) { let v = x[i]; for (let j = 0; j < i; j++) v -= a[i * N + j] * x[j]; x[i] = v; }
    for (i = N - 1; i >= 3; i -= 4) { const r0 = i * N, r1 = r0 - N, r2 = r1 - N, r3 = r2 - N; let s0 = x[i], s1 = x[i - 1], s2 = x[i - 2], s3 = x[i - 3]; for (let j = i + 1; j < N; j++) { const v = x[j]; s0 -= a[r0 + j] * v; s1 -= a[r1 + j] * v; s2 -= a[r2 + j] * v; s3 -= a[r3 + j] * v; }
      s0 /= a[r0 + i]; s1 -= a[r1 + i] * s0; s1 /= a[r1 + i - 1]; s2 -= a[r2 + i] * s0; s2 -= a[r2 + i - 1] * s1; s2 /= a[r2 + i - 2]; s3 -= a[r3 + i] * s0; s3 -= a[r3 + i - 1] * s1; s3 -= a[r3 + i - 2] * s2; s3 /= a[r3 + i - 3]; x[i] = s0; x[i - 1] = s1; x[i - 2] = s2; x[i - 3] = s3; }
    for (; i >= 0; i--) { let v = x[i]; for (let j = i + 1; j < N; j++) v -= a[i * N + j] * x[j]; x[i] = v / a[i * N + i]; }
    return x;
  }
  // build 380: the solved form of the panels that stand, kept from one solve of the auto trim to the next. S is the inverse of their block of the lattice's matrix, at N by N places, with 0 for each panel that is out. A panel that leaves or joins changes S by one product, as on the GPU (frame.wgsl's airX to airY)
  // and in the CPU step (test/cpu_air.js's change), so nothing is factored again, and a call multiplies the panels that stand alone. Up to build 379 each solve for a plane that lost or got a panel factored their block anew: 4 to 10 ms in one piece in the lab, three times that on a phone, so a late picture
  function form(m, inv) { const N = m.N; return { N: N, A: m.A, inv: inv || null, S: new Float64Array(N * N), on: new Uint8Array(N), list: new Int32Array(0), u: new Float64Array(N), v: new Float64Array(N), a: new Float64Array(N), r: new Float64Array(N), n: 0 }; } // inv: the whole design's solved form (proc/air.js's inv64), or none; on: 1 for a panel that is in; list: those, in order; n: the changes so far
  function lets(Q, k) { // panel k leaves: S loses its column times its row, over its own number
    const N = Q.N, S = Q.S, L = Q.list, n = L.length, o = k * N, d = 1 / S[o + k];
    for (let a = 0; a < n; a++) { const i = L[a], r = i * N; if (i === k) continue; const c = S[r + k] * d; if (c !== 0) for (let b = 0; b < n; b++) { const j = L[b]; S[r + j] -= c * S[o + j]; } S[r + k] = 0; }
    for (let b = 0; b < n; b++) S[o + L[b]] = 0; Q.on[k] = 0; Q.list = L.filter((i) => i !== k); Q.n++;
  }
  function takes(Q, k) { // panel k joins: with a its column of the matrix and r its row, S gains (S a)(r S) / d, d its own entry less r S a
    const N = Q.N, S = Q.S, A = Q.A, L = Q.list, n = L.length, u = Q.u, v = Q.v, ca = Q.a, cr = Q.r, o = k * N; let d = A[o + k];
    for (let b = 0; b < n; b++) { ca[b] = A[L[b] * N + k]; cr[b] = A[o + L[b]]; v[b] = 0; }
    for (let a = 0; a < n; a++) { const r = L[a] * N, w = cr[a]; let p = 0; for (let b = 0; b < n; b++) { const s = S[r + L[b]]; p += s * ca[b]; v[b] += w * s; } u[a] = p; } for (let a = 0; a < n; a++) d -= cr[a] * u[a]; d = 1 / d;
    for (let a = 0; a < n; a++) { const r = L[a] * N, c = u[a] * d; for (let b = 0; b < n; b++) S[r + L[b]] += c * v[b]; S[r + k] = -c; } for (let b = 0; b < n; b++) S[o + L[b]] = -v[b] * d; S[o + k] = d;
    Q.on[k] = 1; const M = new Int32Array(n + 1); let t = 0; for (; t < n && L[t] < k; t++) M[t] = L[t]; M[t] = k; for (; t < n; t++) M[t + 1] = L[t]; Q.list = M; Q.n++;
  }
  function* follow(Q, want) { // the form goes to the panels of want, one a slice. Returns what aero takes as a model's lc
    const N = Q.N; let n = 0, diff = 0; for (let k = 0; k < N; k++) { n += want[k] ? 1 : 0; if (!!Q.on[k] !== !!want[k]) diff++; }
    const from = [diff * n * n, n * n * n / 3, Q.inv ? (N * N * N - n * n * n) / 3 : Infinity], way = from.indexOf(Math.min(...from)); // a quite different plane: it starts anew with no panel, or from the whole design, when that takes fewer products
    if (way > 0 && diff > 0) { const all = way === 2; if (all) Q.S.set(Q.inv); else Q.S.fill(0); Q.on.fill(all ? 1 : 0); Q.list = all ? Int32Array.from({ length: N }, (_, k) => k) : new Int32Array(0); yield; }
    for (let k = 0; k < N; k++) if (Q.on[k] && !want[k]) { lets(Q, k); yield; } for (let k = 0; k < N; k++) if (!Q.on[k] && want[k]) { takes(Q, k); yield; } return { on: Q.list, S: Q.S }; }
  let W3 = new Float64Array(0); // each panel's flow at its bound vortex from the others' (x, y, z)
  function aero(model, vb, wb, windB, defl, windAt, fio) { // fio: a bending frame's panel normals and speeds (in), and panel forces (out). Build 146: fio.Xc (each panel's normal wash at its
    // collocation point from the other bodies' flow) and fio.Xm (that flow at its bound vortex's middle, body axes), when the bodies fly on their own lattices (test/cpu_air.js)
    const P = model.panels, N = model.N, b = model.b, G = model.G, nrm = model.nrm, rho = PHYS.air.rho, nu = PHYS.air.nu, geo = model.geo, gC = geo.C, gP = geo.Pc, gM = geo.M, gl = geo.l, ge = geo.e1;
    const R = model.Rmap; R.clear(); // each control's turn, by its name: a map, so a loose part's new zone gives no object a new shape (build 86)
    for (const id in model.controls) { const d = defl && defl[id] ? defl[id] : 0; if (d) R.set(id, rotm(model.controls[id].axisInc, d)); }
    for (let k = 0; k < N; k++) { const c = P[k].control, nb = fio ? fio.N[k] : P[k].n, Rc = c ? R.get(c) : undefined; nrm[k] = Rc ? mv(Rc, nb) : nb; }
    const fv = fio ? fio.V : null; // each panel's own speed as the frame bends
    // the air's velocity relative to the paper at a body point r is a - (v + w x r); with windAt, gusts vary across the plane
    const v0 = vb[0], v1 = vb[1], v2 = vb[2], w0 = wb[0], w1 = wb[1], w2 = wb[2]; let a0 = windB[0], a1 = windB[1], a2 = windB[2]; const wa = windAt ? (q) => { const w = windAt(q); a0 = w[0]; a1 = w[1]; a2 = w[2]; } : null;
    const xc = fio ? fio.Xc : null, xm = fio ? fio.Xm : null;
    for (let i = 0; i < N; i++) { const o = 3 * i, x = gC[o], y = gC[o + 1], z = gC[o + 2], n = nrm[i]; if (wa) wa(P[i].C); let ux = a0 - (v0 + w1 * z - w2 * y), uy = a1 - (v1 + w2 * x - w0 * z), uz = a2 - (v2 + w0 * y - w1 * x); if (fv) { ux -= fv[o]; uy -= fv[o + 1]; uz -= fv[o + 2]; } const q = -(ux * n[0] + uy * n[1] + uz * n[2]); b[i] = xc ? q - xc[i] : q; }
    const dk = model.dk; if (dk) for (let t = 0; t < dk.length; t++) b[dk[t]] = 0; // a panel with no paper left holds no flow (build 92)
    const pend = model.pend; if (pend) for (let t = 0; t < pend.length; t++) b[pend[t]] = 0; // the live structure takes one panel a step out of the solve (build 136): one that waits holds no flow either
    const lc = model.lc; if (lc && lc.S) { const on = lc.on, n = on.length, S = lc.S; G.fill(0); let t = 0; // build 240: the solved form on the panels that are in (test/cpu_air.js)
      for (; t + 3 < n; t += 4) { const o0 = on[t] * N, o1 = on[t + 1] * N, o2 = on[t + 2] * N, o3 = on[t + 3] * N; let s0 = 0, s1 = 0, s2 = 0, s3 = 0; for (let q = 0; q < n; q++) { const j = on[q], v = b[j]; s0 += S[o0 + j] * v; s1 += S[o1 + j] * v; s2 += S[o2 + j] * v; s3 += S[o3 + j] * v; } G[on[t]] = s0; G[on[t + 1]] = s1; G[on[t + 2]] = s2; G[on[t + 3]] = s3; }
      for (; t < n; t++) { const o = on[t] * N; let v = 0; for (let q = 0; q < n; q++) v += S[o + on[q]] * b[on[q]]; G[on[t]] = v; } }
    else if (lc) { const on = lc.on, n = on.length; for (let t = 0; t < n; t++) lc.b[t] = b[on[t]]; solve4(lc.lu, lc.b, lc.x); G.fill(0); for (let t = 0; t < n; t++) G[on[t]] = lc.x[t]; } // build 224: the block of the panels that stand
    else { solve4(model.lu, b, G); if (dk) deadSolve(model, G); } // and leaves the solve exactly
    if (pend) for (let t = 0; t < pend.length; t++) G[pend[t]] = 0; // and has no circulation, though the others' solve still counts it until it leaves
    let Fx = 0, Fy = 0, Fz = 0, Mx = 0, My = 0, Mz = 0, stalled = 0, attached = 1;
    const by = model.diag ? model.surfaces.map(() => [0, 0, 0, 0, 0, 0]) : null;
    const Wx = model.Wx, Wy = model.Wy, Wz = model.Wz, T = model.T, Ns = model.Ns, KJ = model.KJ;
    T.fill(0); Ns.fill(0);
    // each panel's attached share, from its own angle to the local air (the same blend as below). On a matchstick plane a
    // stalled panel's circulation induces only that share on the others (build 72): a wing falling flat no longer drives
    // huge sideways forces on its fins through an attached-flow circulation it does not have
    const ws = model.ws || (model.ws = new Float64Array(N)), shareInd = !!model.sticks;
    // build 224: gw: each panel's flow as the others feel it, and nz: the panels with one. A panel with none gives nothing and has no force, so the sums below leave it out: the same numbers, in a quarter of the time or less
    const gw = model.gw && model.gw.length === N ? model.gw : (model.gw = new Float64Array(N)), nz = model.nz && model.nz.length === N ? model.nz : (model.nz = new Int32Array(N)); let n1 = 0;
    for (let k = 0; k < N; k++) { let w = 1; if (!(lc && G[k] === 0)) { const o = 3 * k, p = P[k], n = nrm[k], nx = n[0], ny = n[1], nz_ = n[2], x = gP[o], y = gP[o + 1], z = gP[o + 2]; if (wa) wa(p.Pc); let ux = a0 - (v0 + w1 * z - w2 * y), uy = a1 - (v1 + w2 * x - w0 * z), uz = a2 - (v2 + w0 * y - w1 * x); if (fv) { ux -= fv[o]; uy -= fv[o + 1]; uz -= fv[o + 2]; }
        const un = ux * nx + uy * ny + uz * nz_, tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz_; w = 1 / (1 + Math.exp((Math.abs(Math.atan2(un, Math.sqrt(tx * tx + ty * ty + tz * tz)) - p.bow) - p.alphaS) / geo.wide[k])); } // (p.bow, build 341: how far the panel's arch turns it, proc/air.js: air follows an arch, so the angle that lets go is its strip's, not the panel's own)
      ws[k] = w; const g = shareInd ? G[k] * w * P[k].fill : G[k]; gw[k] = g; if (g !== 0) nz[n1++] = k; }
    // the flow at each bound vortex from all of them, two rows at a time
    if (W3.length < 3 * N) W3 = new Float64Array(3 * N); const U = W3; let hold = -1;
    for (let k = 0; k <= N; k++) { if (k < N && G[k] === 0) continue; if (k < N && hold < 0) { hold = k; continue; } const p = hold; if (p < 0) break; hold = -1; const q = k < N ? k : p, r = p * N, s = q * N; let x0 = 0, y0 = 0, z0 = 0, x1 = 0, y1 = 0, z1 = 0;
      for (let t = 0; t < n1; t++) { const j = nz[t], g = gw[j], c = r + j, d = s + j; x0 += Wx[c] * g; y0 += Wy[c] * g; z0 += Wz[c] * g; x1 += Wx[d] * g; y1 += Wy[d] * g; z1 += Wz[d] * g; }
      U[3 * p] = x0; U[3 * p + 1] = y0; U[3 * p + 2] = z0; U[3 * q] = x1; U[3 * q + 1] = y1; U[3 * q + 2] = z1; if (k === N) break; }
    // pass 1: Kutta-Joukowski force on each bound vortex; each strip sums its leading-edge thrust
    for (let k = 0; k < N; k++) {
      const o = 3 * k; if (G[k] === 0) { KJ[o] = 0; KJ[o + 1] = 0; KJ[o + 2] = 0; continue; }
      const p = P[k], n = nrm[k], x = gM[o], y = gM[o + 1], z = gM[o + 2]; if (wa) wa(p.M);
      let ux = a0 - (v0 + w1 * z - w2 * y), uy = a1 - (v1 + w2 * x - w0 * z), uz = a2 - (v2 + w0 * y - w1 * x);
      if (fv) { ux -= fv[o]; uy -= fv[o + 1]; uz -= fv[o + 2]; }
      if (xm) { ux += xm[o]; uy += xm[o + 1]; uz += xm[o + 2]; }
      ux += U[o]; uy += U[o + 1]; uz += U[o + 2];
      const g = rho * G[k], l0 = gl[o], l1 = gl[o + 1], l2 = gl[o + 2], fx = g * (uy * l2 - uz * l1), fy = g * (uz * l0 - ux * l2), fz = g * (ux * l1 - uy * l0);
      KJ[o] = fx; KJ[o + 1] = fy; KJ[o + 2] = fz;
      Ns[p.gs] += fx * n[0] + fy * n[1] + fz * n[2];
      if (!p.control) T[p.gs] += fx * ge[o] + fy * ge[o + 1] + fz * ge[o + 2];
    }
    // pass 2: thin paper keeps only the normal force. The thrust a strip would get from leading-edge
    // suction becomes vortex lift at its leading edge instead (Lamar's form of the Polhamus analogy).
    const cn90 = PHYS.plate.cn90, pn = model.pn, mpf = model.pf, fpf = fio ? fio.pf : null;
    for (let k = 0; k < N; k++) {
      const p = P[k], n = nrm[k], o = 3 * k; if (lc && p.fill === 0) { pn[k] = 0; if (mpf) { mpf[o] = 0; mpf[o + 1] = 0; mpf[o + 2] = 0; } continue; } // (build 224: a panel that is not there)
      const nx = n[0], ny = n[1], nz_ = n[2], k0 = KJ[o], k1 = KJ[o + 1], k2 = KJ[o + 2]; let nVortex = k0 * nx + k1 * ny + k2 * nz_;
      if (p.front && !DEBUG.noSuction && T[p.gs] > 0) nVortex += (Ns[p.gs] >= 0 ? 1 : -1) * T[p.gs] / geo.edge[k];
      const px = gP[o], py = gP[o + 1], pz = gP[o + 2], area = geo.area[k]; if (wa) wa(p.Pc);
      let ux = a0 - (v0 + w1 * pz - w2 * py), uy = a1 - (v1 + w2 * px - w0 * pz), uz = a2 - (v2 + w0 * py - w1 * px);
      if (fv) { ux -= fv[o]; uy -= fv[o + 1]; uz -= fv[o + 2]; }
      const un = ux * nx + uy * ny + uz * nz_, tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz_, ut = Math.sqrt(tx * tx + ty * ty + tz * tz), alpha = Math.atan2(un, ut), q = 0.5 * rho * (un * un + ut * ut);
      const w = 1 / (1 + Math.exp((Math.abs(alpha - p.bow) - p.alphaS) / geo.wide[k]));
      if (w < 0.5) stalled += area;
      if (w < attached && Math.abs(nz_) >= 0.7) attached = w; // the lifting panels' flow: 1 fully attached, 0 a flat plate
      const plate = (1 - w) * cn90 * q * area * Math.sin(alpha), nForce = w * nVortex + plate;
      pn[k] = nForce; // each panel's normal force, kept for the paper's creases
      const re = Math.max(ut * geo.chord[k] / nu, 100), cf = 1.328 / Math.sqrt(re), ff = cf * rho * ut * area * p.rub; // both sides (rub, build 358: a feather is smoother than paper: proc/loot.js's rubOf)
      // a round leading edge (a matchstick) keeps its suction: the whole Kutta-Joukowski force, as in attached flow
      let n0, n1_, n2_; if (p.roundLE) { n0 = w * k0 + nx * plate; n1_ = w * k1 + ny * plate; n2_ = w * k2 + nz_ * plate; } else { n0 = nx * nForce; n1_ = ny * nForce; n2_ = nz_ * nForce; } let f0 = tx * ff, f1 = ty * ff, f2 = tz * ff;
      if (shareInd && p.fill < 1) { const c = p.fill; n0 *= c; n1_ *= c; n2_ *= c; f0 *= c; f1 *= c; f2 *= c; } // only the paper under the panel pushes
      const ax = px + (gM[o] - px) * w, ay = py + (gM[o + 1] - py) * w, az = pz + (gM[o + 2] - pz) * w, e0 = n0 + f0, e1 = n1_ + f1, e2 = n2_ + f2;
      if (mpf) { mpf[o] = e0; mpf[o + 1] = e1; mpf[o + 2] = e2; } // each panel's own push, for the cut loads (build 74)
      if (fpf) { fpf[o] = e0; fpf[o + 1] = e1; fpf[o + 2] = e2; }
      const m0 = ay * n2_ - az * n1_ + py * f2 - pz * f1, m1 = az * n0 - ax * n2_ + pz * f0 - px * f2, m2 = ax * n1_ - ay * n0 + px * f1 - py * f0; Fx += e0; Fy += e1; Fz += e2; Mx += m0; My += m1; Mz += m2;
      if (by) { const s = by[p.surf]; s[0] += e0; s[1] += e1; s[2] += e2; s[3] += m0; s[4] += m1; s[5] += m2; }
    }
    const air0 = windB[0], air1 = windB[1], air2 = windB[2]; let K = model.sk; if (!K || K.of !== model.sticks || K.and !== model.cover || model.dead || model.deadSkin) K = model.sk = sticksIn(model);
    { const a = K.a; for (let i = 0, e = 7 * K.n; i < e; i += 7) { // matchsticks: cross-flow drag on each, at its middle (a dead one has none)
      const x = a[i], y = a[i + 1], z = a[i + 2], dx = a[i + 3], dy = a[i + 4], dz = a[i + 5], ux = air0 - (v0 + w1 * z - w2 * y), uy = air1 - (v1 + w2 * x - w0 * z), uz = air2 - (v2 + w0 * y - w1 * x), ua = ux * dx + uy * dy + uz * dz, px = ux - ua * dx, py = uy - ua * dy, pz = uz - ua * dz;
      const k = 0.5 * rho * a[i + 6] * Math.sqrt(px * px + py * py + pz * pz), f0 = k * px, f1 = k * py, f2 = k * pz; Fx += f0; Fy += f1; Fz += f2; Mx += y * f2 - z * f1; My += z * f0 - x * f2; Mz += x * f1 - y * f0; } }
    { const c = K.c; for (let i = 0, e = 8 * K.m; i < e; i += 8) { // covering paper on a truss: skin friction along it, no lift (lost paper has none)
      const x = c[i], y = c[i + 1], z = c[i + 2], nx = c[i + 3], ny = c[i + 4], nz_ = c[i + 5], ux = air0 - (v0 + w1 * z - w2 * y), uy = air1 - (v1 + w2 * x - w0 * z), uz = air2 - (v2 + w0 * y - w1 * x), un = ux * nx + uy * ny + uz * nz_, tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz_, ut = Math.sqrt(tx * tx + ty * ty + tz * tz);
      const k = 0.5 * rho * ut * c[i + 6] * 1.328 / Math.sqrt(Math.max(ut * c[i + 7] / nu, 100)), f0 = k * tx, f1 = k * ty, f2 = k * tz; Fx += f0; Fy += f1; Fz += f2; Mx += y * f2 - z * f1; My += z * f0 - x * f2; Mz += x * f1 - y * f0; } }
    return { F: [Fx, Fy, Fz], M: [Mx, My, Mz], stalledArea: stalled, attached: attached, bySurface: by };
  }
  // ---- a build's lattice, and each panel's ties to the live structure's joints (new) ----
  // St: the build's live structure (FBF.frame.make). Its balance point is the airframe's origin, as build 94's. A panel's host is its own square: the square's four joints, and
  // the weights of its points on them (bilinear in the square, so a rigid move of the square gives each point its exact speed). side: +1 when the panel's normal is the
  // square's own (its diagonals' cross product, corner 0 to 2 and 1 to 3), else -1.
  function weights(Q, P) { // P on the square Q (four corners in order): P = Q0 + s (Q1 - Q0) + t (Q3 - Q0) in its plane, and the four corners' bilinear weights
    const e1 = sub(Q[1], Q[0]), e2 = sub(Q[3], Q[0]), d = sub(P, Q[0]), a = dot(e1, e1), b = dot(e1, e2), c = dot(e2, e2), p = dot(d, e1), q = dot(d, e2), det = a * c - b * b;
    const s = (p * c - q * b) / det, t = (q * a - p * b) / det;
    return [(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t];
  }
  function make(B, St, nu, nw) {
    const cg = St.cg, cells = cellsOf(B, cg), cover = cells.filter((c) => c.cover), surfs = mergeCells(cells.filter((c) => !c.cover)), M = mesh(surfs, nu, nw), sticks = sticksOf(B, cg);
    const sqOf = new Map(); for (let s = 0; s < St.nQ; s++) sqOf.set(St.from[St.nS + 2 * s], s); // a skin's place in B.skins -> its square in the live structure
    // build 253: the strips in the order of the plane's sizes (proc/frame.js), each strip with its panels in a row. A strip has the size of its first square. np: for each size, how many panels a plane of that size has at the most, the first ones
    const runs = []; for (const p of M.panels) { const r = runs[runs.length - 1], key = St.keyP[St.nS + sqOf.get(p.cell.k)]; if (r && r.surf === p.surf && r.strip === p.strip) { r.key = Math.min(r.key, key); r.p.push(p); } else runs.push({ surf: p.surf, strip: p.strip, key: key, p: [p] }); }
    runs.sort((a, b) => a.key - b.key); M.panels = [].concat(...runs.map((r) => r.p)); const np = St.sizes.map((z, c) => runs.reduce((a, r) => a + (r.key <= c ? r.p.length : 0), 0));
    const m = model(surfs, M.panels, {}, sticks, M.spans);
    m.cover = cover.map((c) => ({ c: c.cen, n: c.n, area: c.area, chord: Math.sqrt(c.area), id: c.id, k: -1 })); // covering paper on a truss: skin friction along it, no lift (build 94's planeBodyGen)
    const N = m.N, host = new Int32Array(N * 4), sq = new Int32Array(N), w = new Float64Array(N * 12), side = new Float64Array(N); // w: the weights of C, M and Pc
    m.panels.forEach((p, k) => {
      const c = p.cell, s = sqOf.get(c.k); if (s === undefined) throw new Error('a lifting square with no place in the live structure: ' + c.id);
      sq[k] = s; for (let e = 0; e < 4; e++) host[k * 4 + e] = St.sq[s * 8 + e];
      [p.C, p.M, p.Pc].forEach((P, i) => { const ww = weights(c.Q, P); for (let e = 0; e < 4; e++) w[k * 12 + i * 4 + e] = ww[e]; });
      side[k] = dot(cross(sub(c.Q[2], c.Q[0]), sub(c.Q[3], c.Q[1])), p.n) < 0 ? -1 : 1;
    });
    const coverSq = cover.map((c) => { const s = sqOf.get(c.k); return s === undefined ? -1 : s; });
    return { model: m, surfs: surfs, cells: cells, N: N, host: host, sq: sq, w: w, side: side, coverSq: coverSq, np: np };
  }
  return { horseshoe: horseshoe, CORE2: CORE2, make: make, model: model, mesh: mesh, cellsOf: cellsOf, mergeCells: mergeCells, sticksOf: sticksOf, aero: aero, luDecompose: luDecompose, luStep: luStep, luSolve: luSolve, deadPanels: deadPanels, form: form, follow: follow, weights: weights, DEBUG: DEBUG };
})();
