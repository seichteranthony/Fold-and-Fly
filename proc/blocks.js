// Build 227 (Tony, 2026-12-22, 18:57: "The problem is those long bits on the cpu. That's meant to be figured on gpu.", and 20:11: "I'm trying to integrate the expensive part the cpu is doing into what the GPU is doing."): the
// solve's coarse correction on fixed blocks. The frame's joints fall into blocks once, from the design alone: each rank of a hull, each wheel and pin, and the cells of the wing, the tails and the fins. A block moves as a rigid
// body. In each round the step (test/cpu_step.js's coarse; particle/frame.wgsl's blkR to blkZ) adds up the stiffness between two blocks from the links that cross between them, as these are on and stand now, with each joint's
// inertia, its air and its contacts, and solves all blocks together exactly, in a fixed order. So a load reaches the far end of the plane in each round. A part that comes, breaks or goes changes a sum and nothing else.
// Up to build 225 the CPU made the correction's matrices (the levels: proc/levels.js) in a job of up to 3 s after each change, so the parts that came or broke since had no long-wave stiffness.
// This module makes the tables that the GPU and the CPU step share: each joint's block, the blocks' edges with their links, and the elimination, in levels of blocks that share no edge. It also holds the sweeps' colors and the
// whisker on the turns (both from proc/levels.js, unchanged). Everything here comes from the design once, at load.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.blocks = (function () {
  'use strict';
  const SV = FBF.SOLVE;
  const MOST = 32; // the most joints that a block may hold (frame.wgsl's blkR compares them in pairs)
  const RANK = 0.3 * 0.048; // m: joints of a hull that stand nearer than this along the hull are one rank (0.3 of a bay)
  const NONE = 0xffffffff, DIAG = 0x40000000, FRESH = 0x80000000; // a target's word: a block's own matrix (else an edge's or a fill's place), and one that starts from zero (a fill's first sum)
  function colors(St) { // joints colored so that no two joints of one color share a link: a color's joints move at once, and each color costs the GPU its own two dispatches in each sweep. Build 247 (Tony, 2026-12-25, 21:55: "Do a perf scan."): the next joint is the one whose neighbors hold the most
    // colors already (Brelaz's rule), and then the last color goes away while each of its joints finds a lower one, by a change of two colors along a chain (Kempe's). So the planes take 6 colors, as many as the joints of a hull's bay that all hold to each other. Up to build 246, the busiest joints first: 8 on the game's frame, and the last two held 28 of its 1030 joints
    const n = St.n, nb = []; for (let i = 0; i < n; i++) nb.push(new Set());
    for (let k = 0; k < St.nL; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; nb[i].add(j); nb[j].add(i); }
    const col = new Int32Array(n).fill(-1), near = nb.map(() => new Set());
    for (let t = 0; t < n; t++) {
      let b = -1; for (let i = 0; i < n; i++) if (col[i] < 0 && (b < 0 || near[i].size > near[b].size || (near[i].size === near[b].size && nb[i].size > nb[b].size))) b = i;
      let c = 0; while (near[b].has(c)) c++; col[b] = c; for (const j of nb[b]) near[j].add(c);
    }
    const chain = (i, a, b, seen) => { const todo = [i], out = []; seen.add(i); while (todo.length) { const v = todo.pop(); out.push(v); for (const u of nb[v]) if (!seen.has(u) && (col[u] === a || col[u] === b)) { seen.add(u); todo.push(u); } } return out; }; // the joints of the colors a and b that hang together with joint i
    const lower = (v, m) => { // joint v leaves color m for a lower one: true when it found one
      const has = new Set(); for (const u of nb[v]) has.add(col[u]); for (let a = 0; a < m; a++) if (!has.has(a)) { col[v] = a; return true; }
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { if (a === b) continue; const seen = new Set(), turn = []; let ok = true; for (const u of nb[v]) if (ok && col[u] === a && !seen.has(u)) { const c = chain(u, a, b, seen); if (c.some((x) => col[x] === b && nb[v].has(x))) ok = false; else turn.push(c); }
        if (ok) { for (const c of turn) for (const x of c) col[x] = col[x] === a ? b : a; col[v] = a; return true; } }
      return false; };
    let nc = 0; for (let i = 0; i < n; i++) nc = Math.max(nc, col[i] + 1);
    for (; nc > 1; nc--) { const was = col.slice(); let ok = true; for (let i = 0; i < n && ok; i++) if (was[i] === nc - 1) ok = lower(i, nc - 1); if (!ok) { col.set(was); break; } }
    const start = new Uint32Array(nc + 1), list = new Uint32Array(n); let o = 0;
    for (let c = 0; c < nc; c++) { start[c] = o; for (let i = 0; i < n; i++) if (col[i] === c) list[o++] = i; } start[nc] = o;
    return { col: col, n: nc, start: start, list: list };
  }
  function whisker(St) { // build 94's whisker on the turns: a small share of the stiffest turn at rest, so that a joint that nothing holds has a turn to solve too
    const n = St.n, x = new Float64Array(3 * n), q = new Float64Array(4 * n), O = FBF.energy.make(), d = new Float64Array(3 * n), b0 = new Uint8Array(St.nS + St.nQ);
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) x[i * 3 + c] = St.pos[i * 4 + c]; q[i * 4 + 3] = 1; }
    for (let k = 0; k < St.nS; k++) { FBF.energy.link(St, k, x, q, O, St.kg, St.kt, null, b0); for (let e = 0; e < 2; e++) for (let r = 0; r < 3; r++) d[St.lnk[k * 4 + e] * 3 + r] += O.H[(e * 6 + 3 + r) * 13]; }
    let td = 0; for (let i = 0; i < d.length; i++) td = Math.max(td, d[i]);
    return SV.whisker * td + 1e-12;
  }
  function cells(St) { // the frame's cells: each part's connected pieces, split at the median of their longest spread until a cell holds SV.leaf sticks or fewer (build 94's cellTreeGen). Returns each joint's cell: the one with most of its sticks
    const nS = St.nS, n = St.n, X = St.pos, byPart = new Map(), segs = [], mid = new Float64Array(nS * 3), of = new Int32Array(n).fill(-1);
    for (let k = 0; k < nS; k++) { const p = St.part[k]; if (!byPart.has(p)) byPart.set(p, []); byPart.get(p).push(k); for (let c = 0; c < 3; c++) mid[k * 3 + c] = (X[St.lnk[k * 4] * 4 + c] + X[St.lnk[k * 4 + 1] * 4 + c]) / 2; }
    for (const lst of byPart.values()) {
      const up = new Map(), top = (x) => { while (up.get(x) !== x) { up.set(x, up.get(up.get(x))); x = up.get(x); } return x; };
      for (const k of lst) { up.set(St.lnk[k * 4], St.lnk[k * 4]); up.set(St.lnk[k * 4 + 1], St.lnk[k * 4 + 1]); }
      for (const k of lst) { const a = top(St.lnk[k * 4]), b = top(St.lnk[k * 4 + 1]); if (a !== b) up.set(a, b); }
      const comp = new Map(); for (const k of lst) { const t = top(St.lnk[k * 4]); if (!comp.has(t)) comp.set(t, []); comp.get(t).push(k); }
      for (const c of comp.values()) segs.push(c);
    }
    const leaf = [], cut = (lst) => {
      if (lst.length <= SV.leaf) { leaf.push(lst); return; }
      let ax = 0, best = -Infinity; for (let c = 0; c < 3; c++) { let lo = Infinity, hi = -Infinity; for (const k of lst) { lo = Math.min(lo, mid[k * 3 + c]); hi = Math.max(hi, mid[k * 3 + c]); } if (hi - lo > best) { best = hi - lo; ax = c; } }
      const s = lst.slice().sort((a, b) => mid[a * 3 + ax] - mid[b * 3 + ax]), h = s.length >> 1; cut(s.slice(0, h)); cut(s.slice(h));
    };
    for (const s of segs) cut(s);
    const cnt = Array.from({ length: n }, () => new Map()); leaf.forEach((lst, L) => { for (const k of lst) for (const j of [St.lnk[k * 4], St.lnk[k * 4 + 1]]) cnt[j].set(L, (cnt[j].get(L) || 0) + 1); });
    for (let j = 0; j < n; j++) { let bL = -1, bc = -1; for (const [L, c] of cnt[j]) if (c > bc || (c === bc && L < bL)) { bL = L; bc = c; } of[j] = bL; }
    return of;
  }
  function blocksOf(St) { // each joint's block, by a key: a wheel or a pin alone; a joint of a hull that is none of the wing's, with its hull's rank; every other joint with its cell
    const n = St.n, cell = cells(St), key = new Array(n), HULL = new Set(['keel', 'crew', 'pylon']), ys = new Map(), hullOf = new Int32Array(n).fill(-2);
    for (let i = 0; i < n; i++) { if ((St.gearKind && St.gearKind[i]) || (St.wingJ && St.wingJ[i])) continue; for (let e = St.inc[i]; e < St.inc[i + 1]; e++) { const k = St.inc[e] >> 1; if (k < St.nS && HULL.has(St.part[k])) { const h = St.of ? St.of[k] : 0; if (hullOf[i] === -2 || h < hullOf[i]) hullOf[i] = h; } } }
    for (let i = 0; i < n; i++) if (hullOf[i] > -2) { if (!ys.has(hullOf[i])) ys.set(hullOf[i], []); ys.get(hullOf[i]).push(St.pos[i * 4 + 1]); }
    for (const [h, l] of ys) { l.sort((a, b) => a - b); const from = [l[0]]; for (const y of l) if (y - from[from.length - 1] > RANK) from.push(y); ys.set(h, from); } // each rank's first place along its hull
    for (let i = 0; i < n; i++) { if (St.gearKind && St.gearKind[i]) key[i] = 'g' + i; else if (hullOf[i] > -2) { const f = ys.get(hullOf[i]); let r = 0; while (r + 1 < f.length && f[r + 1] <= St.pos[i * 4 + 1]) r++; key[i] = 'h' + hullOf[i] + ':' + r; } else key[i] = cell[i] < 0 ? 'j' + i : 'c' + cell[i]; }
    const id = new Map(), of = new Int32Array(n), name = []; for (let i = 0; i < n; i++) { if (!id.has(key[i])) { id.set(key[i], id.size); name.push(key[i]); } of[i] = id.get(key[i]); }
    return { of: of, nb: id.size, name: name };
  }
  function order(nb, adj) { // the elimination's levels: in each, blocks that share no edge, those with the fewest neighbors first and then those that make the fewest new edges, as many as fit. Returns each level's blocks, and each block's neighbors when it goes
    const ad = adj.map((s) => new Set(s)), done = new Uint8Array(nb), levels = [], nbr = new Array(nb); let left = nb;
    const fill = (p) => { const N = [...ad[p]]; let f = 0; for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) if (!ad[N[a]].has(N[b])) f++; return f; };
    while (left > 0) {
      const cand = [], used = new Uint8Array(nb), pick = []; for (let i = 0; i < nb; i++) if (!done[i]) cand.push([ad[i].size, fill(i), i]);
      cand.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
      for (const c of cand) { if (used[c[2]]) continue; pick.push(c[2]); used[c[2]] = 1; for (const u of ad[c[2]]) used[u] = 1; }
      for (const p of pick) { const N = [...ad[p]]; nbr[p] = N; done[p] = 1; left--; for (const u of N) { ad[u].delete(p); for (const w of N) if (w !== u) ad[u].add(w); } }
      levels.push(pick);
    }
    return { levels: levels, nbr: nbr };
  }
  function make(St) { // the tables, all in one array of words (tab), and where each starts (at). Counts: nb blocks, ne edges, ns places for the blocks between two blocks (the edges' and the fill's), nw workgroups of the edges' lanes
    const n = St.n, R = blocksOf(St), nb = R.nb, of = R.of, joints = Array.from({ length: nb }, () => []), adj = Array.from({ length: nb }, () => new Set()), by = new Map(), nz = St.sizes.length, kb = new Uint8Array(nb).fill(255); // build 253: nz, the plane's sizes (proc/frame.js), and kb, each block's size: the least of its joints'. The blocks are numbered in the joints' order, so the smaller sizes' blocks come first
    for (let i = 0; i < n; i++) { joints[of[i]].push(i); kb[of[i]] = Math.min(kb[of[i]], St.keyJ[i]); }
    for (const l of joints) if (l.length > MOST) throw new Error('a block of the coarse correction holds ' + l.length + ' joints, and the step takes ' + MOST);
    for (let k = 0; k < St.nL; k++) { const a = of[St.lnk[k * 4]], b = of[St.lnk[k * 4 + 1]]; if (a !== b) { adj[a].add(b); adj[b].add(a); } }
    const E = order(nb, adj), pos = new Int32Array(nb), seq = []; for (const l of E.levels) { const at0 = new Map(l.map((p, i) => [p, i])); l.sort((a, b) => kb[a] - kb[b] || at0.get(a) - at0.get(b)); } // (build 253: in each level the blocks of the smaller sizes first. They share no edge, so their order is free)
    for (const l of E.levels) for (const p of l) { pos[p] = seq.length; seq.push(p); }
    const row = [], col = [], place = new Map(), first = new Int32Array(nb + 1); // the places: each block's own row, its later neighbors in order, the blocks in the order in which they go
    seq.forEach((p, s) => { first[s] = row.length; for (const u of E.nbr[p].sort((a, b) => pos[a] - pos[b])) { place.set(p * nb + u, row.length); row.push(p); col.push(u); } }); first[nb] = row.length;
    for (let k = 0; k < St.nL; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], a = of[i], b = of[j]; if (a === b) continue; const up = pos[a] < pos[b], s = place.get(up ? a * nb + b : b * nb + a); if (!by.has(s)) by.set(s, []); by.get(s).push(k * 2 + (up ? 1 : 0)); } // a link's entry names its end that lies in the edge's later block
    const edges = [...by.keys()].sort((a, b) => a - b), eOf = new Map(edges.map((s, e) => [s, e])), be = Array.from({ length: nb }, () => []); edges.forEach((s, e) => { be[row[s]].push(e * 2); be[col[s]].push(e * 2 + 1); });
    const lanes = [], laneK = []; { let used = 64; const ek = edges.map((s) => Math.max(kb[row[s]], kb[col[s]])); edges.map((s, e) => e).sort((a, b) => ek[a] - ek[b] || a - b).forEach((e) => { const s = edges[e], m = Math.min(64, by.get(s).length); if (used + m > 64) { while (lanes.length % 192) lanes.push(0); used = 0; laneK.push(ek[e]); } for (let l = 0; l < m; l++) lanes.push(e, used, m); used += m; }); while (lanes.length % 192) lanes.push(0); } // the edges' lanes: whole edges packed into workgroups of 64, a lane a link (an edge with more loops over them): (the edge, its first lane, its lanes; 0: idle). Build 253: the smaller sizes' edges first (laneK: the size from which on a workgroup has work)
    const ends = Array.from({ length: nz }, () => []), lev = [], tgt = [], con = [], seen = new Set(edges); let s0 = 0, p0 = 0;
    for (const l of E.levels) { // a level: its blocks, their rows' places, and what their going changes: each target with its pairs of places
      const T = new Map(), add = (key, a, b) => { if (!T.has(key)) T.set(key, []); T.get(key).push(a, b); }, t0 = tgt.length / 3, s1 = first[p0 + l.length];
      for (let s = p0; s < p0 + l.length; s++) for (let a = first[s]; a < first[s + 1]; a++) { add(DIAG + col[a], a, a); for (let b = a + 1; b < first[s + 1]; b++) add(place.get(col[a] * nb + col[b]), a, b); }
      // build 253: a target's size: from there on it may change. One that starts from zero here counts by its own two blocks alone, since a block that goes later adds to it
      const sizeOf = (key, c) => { let own, least = 255; if (key >= DIAG) own = kb[key - DIAG]; else own = Math.max(kb[row[key]], kb[col[key]]); if (key < DIAG && !seen.has(key)) return own; for (let i = 0; i < c.length; i += 2) least = Math.min(least, kb[row[c[i]]]); return Math.max(own, least); };
      const Q = [...T].map(([key, c]) => [key, c, sizeOf(key, c)]).sort((x, y) => x[2] - y[2] || y[1].length - x[1].length || x[0] - y[0]); /* (build 373: those with the most pairs first, so that threads of like work run side by side) */ for (let c = 0; c < nz; c++) { let p = 0, u = 0; while (p < l.length && kb[l[p]] <= c) p++; while (u < Q.length && Q[u][2] <= c) u++; ends[c].push(p0, p0 + p, s0, first[p0 + p], t0, t0 + u); }
      for (const [key, c] of Q) { const fresh = key < DIAG && !seen.has(key); if (key < DIAG) seen.add(key); tgt.push(fresh ? key + FRESH : key, con.length / 2, con.length / 2 + c.length / 2); con.push(...c); }
      lev.push(p0, p0 + l.length, s0, s1, t0, tgt.length / 3); p0 += l.length; s0 = s1;
    }
    const own = [], owns = []; { let used = 64; const fill = () => { while (own.length % 128) own.push(0, 0); }; for (let b = 0; b < nb; b++) { const l = joints[b].concat(be[b].map((e) => DIAG + e)); if (l.length > 64) throw new Error('a block of the coarse correction has ' + l.length + ' joints and edges, and a workgroup takes 64'); if (used + l.length > 64) { fill(); used = 0; owns.push(kb[b]); } for (const v of l) own.push(v, used + 256 * l.length + 65536 * b); used += l.length; } fill(); } // build 373: the lanes for the blocks' own matrices (frame.wgsl's blkD): a lane a joint, or an edge (with DIAG) as the block's list has it
    const back = [], backs = Array.from({ length: nz }, () => []); { let s = 0; for (const l of E.levels) { // build 373: the answers' lanes: each level's blocks, whole, packed into workgroups of 64, a lane a place of the block's row: (the place, or none; the block's first lane, its lanes, the block), and for each size how many of a level's workgroups hold a block of it
      const c0 = back.length / 128, least = []; let used = 64; const fill = () => { while (back.length % 128) back.push(NONE, 0); };
      for (const p of l) { const a = first[s], m = Math.max(1, first[++s] - a); if (m > 64) throw new Error('a block of the coarse correction has ' + m + ' later neighbors, and a workgroup takes 64'); if (used + m > 64) { fill(); used = 0; least.push(kb[p]); } for (let i = 0; i < m; i++) back.push(first[s] > a ? a + i : NONE, used + 256 * m + 65536 * p); used += m; }
      fill(); for (let c = 0; c < nz; c++) { let k = 0; while (k < least.length && least[k] <= c) k++; backs[c].push(c0, c0 + k); } } }
    for (let b = 1; b < nb; b++) if (kb[b] < kb[b - 1]) throw new Error('the blocks do not stand in the order of their sizes');
    const tab = [], at = {}, put = (name, l) => { at[name] = tab.length; for (const v of l) tab.push(v); };
    put('of', of); { const o = tab.length + 4 * nb, w = []; let a = o; for (let b = 0; b < nb; b++) { w.push(a, joints[b].length); a += joints[b].length; w.push(a, be[b].length); a += be[b].length; } put('block', w); for (let b = 0; b < nb; b++) { for (const j of joints[b]) tab.push(j); for (const e of be[b]) tab.push(e); } } // a block: where its joints start, their count, where its edges start, their count
    { let a = tab.length + 5 * edges.length; const w = []; for (const s of edges) { const l = by.get(s).length; w.push(row[s], col[s], s, a, a + l); a += l; } put('edge', w); for (const s of edges) for (const v of by.get(s)) tab.push(v); } // an edge: its two blocks, its place, where its links start and end
    put('lane', lanes); put('level', lev); put('levels', ends.flat()); // (build 253: levels, the same for each size: how far a level's work goes)
    put('piv', seq.flatMap((p, s) => [p, first[s], first[s + 1]])); put('slot', row.flatMap((p, s) => [p, col[s]])); put('tgt', tgt); put('con', con); put('own', own); put('back', back); put('backs', backs.flat());
    const ns = row.length, mat = { join: nb, diag: nb + n, y: nb + n + 7 * nb, edge: nb + n + 9 * nb, slot: nb + n + 9 * nb + 7 * edges.length }; mat.hold = mat.slot + 9 * ns; mat.fac = mat.hold + 7 * nb; mat.z = mat.fac + 7 * nb; mat.size = mat.z + 2 * nb; /* (build 373: fac and z, each block's factor's inverse (7) and its right side times that (2), as its matrix stands) */ // where the GPU's matrices start (vec4s): each block's own piece; each joint's 1 when it takes part; the blocks' own matrices (7 each) and right sides (2); the edges' stiffness (7); the places (9); each block's links to joints that take no part (7)
    return { nb: nb, ne: edges.length, ns: ns, nw: lanes.length / 192, nl: E.levels.length, sizes: ends.map((e, c) => { let l = E.levels.length; while (l > 0 && [0, 2, 4].every((k) => e[6 * (l - 1) + k] === e[6 * (l - 1) + k + 1])) l--; return { blocks: kb.filter((k) => k <= c).length, lanes: laneK.filter((k) => k <= c).length, levels: l, ends: e, backs: backs[c], owns: owns.filter((k) => k <= c).length }; }), of: of, name: R.name, joints: joints, tab: Uint32Array.from(tab), at: at, mat: mat, ops: con.length / 2, colors: colors(St), whisk: whisker(St), most: Math.max(...joints.map((l) => l.length)), DIAG: DIAG, FRESH: FRESH };
  }
  function of(St) { return St.blocks || (St.blocks = make(St)); } // a frame's tables, made once
  // ---- the solve on the CPU, in f64, by the same tables as the GPU's (test/cpu_step.js) ----
  function room(B) { return { D: new Float64Array(36 * B.nb), Y: new Float64Array(6 * B.nb), S: new Float64Array(36 * B.ns), L: new Float64Array(36), W: new Float64Array(36), z: new Float64Array(6) }; } // the blocks' own matrices, their right sides (and the answer), the places
  function low(D, o, L) { // the inverse of the Cholesky factor of the 6 by 6 matrix at D[o..], in its place
    L.fill(0);
    for (let j = 0; j < 6; j++) { let s = D[o + j * 7]; for (let k = 0; k < j; k++) s -= L[j * 6 + k] * L[j * 6 + k]; const d = Math.sqrt(Math.max(s, 1e-300)); L[j * 7] = d; for (let i = j + 1; i < 6; i++) { let t = D[o + i * 6 + j]; for (let k = 0; k < j; k++) t -= L[i * 6 + k] * L[j * 6 + k]; L[i * 6 + j] = t / d; } }
    for (let c = 0; c < 6; c++) for (let r = 0; r < 6; r++) { if (r < c) { D[o + r * 6 + c] = 0; continue; } let s = r === c ? 1 : 0; for (let k = c; k < r; k++) s -= L[r * 6 + k] * D[o + k * 6 + c]; D[o + r * 6 + c] = s / L[r * 7]; }
  }
  function solve(B, M, c) { // the exact solve of all blocks: D and S hold the matrix, Y the right side, and Y the answer afterwards. c (build 253; a test's): on the lists of that size of the plane alone, as the GPU has them
    const T = B.tab, at = B.at, D = M.D, Y = M.Y, S = M.S, W = M.W, z = M.z;
    for (let l = 0; l < B.nl; l++) {
      const o = c === undefined ? at.level + 6 * l : at.levels + 6 * (B.nl * c + l);
      for (let t = T[o]; t < T[o + 1]; t++) { const p = T[at.piv + 3 * t]; low(D, 36 * p, M.L); for (let r = 0; r < 6; r++) { let s = 0; for (let k = 0; k <= r; k++) s += D[36 * p + r * 6 + k] * Y[6 * p + k]; z[r] = s; } for (let r = 0; r < 6; r++) Y[6 * p + r] = z[r]; }
      for (let s = T[o + 2]; s < T[o + 3]; s++) { const p = T[at.slot + 2 * s]; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { let v = 0; for (let k = 0; k <= r; k++) v += D[36 * p + r * 6 + k] * S[36 * s + k * 6 + c]; W[r * 6 + c] = v; } S.set(W, 36 * s); }
      for (let t = T[o + 4]; t < T[o + 5]; t++) {
        const w = T[at.tgt + 3 * t], dg = (w & DIAG) !== 0, id = w & 0x3fffffff, V = dg ? D : S, q = 36 * id; if (w >= FRESH) V.fill(0, q, q + 36);
        for (let c = T[at.tgt + 3 * t + 1]; c < T[at.tgt + 3 * t + 2]; c++) { const a = 36 * T[at.con + 2 * c], b = 36 * T[at.con + 2 * c + 1]; for (let r = 0; r < 6; r++) for (let e = 0; e < 6; e++) { let v = 0; for (let k = 0; k < 6; k++) v += S[a + k * 6 + r] * S[b + k * 6 + e]; V[q + r * 6 + e] -= v; }
          if (dg) { const p = T[at.slot + 2 * (a / 36)]; for (let r = 0; r < 6; r++) { let v = 0; for (let k = 0; k < 6; k++) v += S[a + k * 6 + r] * Y[6 * p + k]; Y[6 * id + r] -= v; } } }
      }
    }
    for (let t = B.nb - 1; t >= 0; t--) { const p = T[at.piv + 3 * t]; if (c !== undefined && p >= B.sizes[c].blocks) continue; for (let r = 0; r < 6; r++) z[r] = Y[6 * p + r];
      for (let s = T[at.piv + 3 * t + 1]; s < T[at.piv + 3 * t + 2]; s++) { const u = T[at.slot + 2 * s + 1]; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) z[r] -= S[36 * s + r * 6 + c] * Y[6 * u + c]; }
      for (let r = 0; r < 6; r++) { let v = 0; for (let k = r; k < 6; k++) v += D[36 * p + k * 6 + r] * z[k]; Y[6 * p + r] = v; } }
  }
  return { of: of, make: make, room: room, solve: solve, colors: colors, whisker: whisker, blocksOf: blocksOf };
})();
