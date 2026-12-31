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
  const PACK = 108, DEEP = 16, SHARE = 4, OWNS = 0x80000000, FACS = 0x40000000, IN = 1 << 14, OUT = 1 << 22, TURN = 1 << 16; // build 387, the packs: the most matrices and the most levels that one holds (a workgroup's own memory has 16 KB: frame.wgsl's pm, pw and pl), and the most pairs that one task takes on the way out; then the marks and the counts in a matrix's word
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
  function queue(adj) { // build 387: the order in which the blocks go for the packs. The next one is the one with the least sum of its neighbors and its depth (how many blocks have to go one after the other before it), and of those the one that makes the fewest new edges. So the tree of the blocks stays low and even, and its packs make fewer levels
    const n = adj.length, ad = adj.map((s) => new Set(s)), dep = new Int32Array(n), left = new Set(ad.keys()), seq = [], fill = (p) => { const l = [...ad[p]]; let f = 0; for (let a = 0; a < l.length; a++) { const s = ad[l[a]]; for (let b = a + 1; b < l.length; b++) if (!s.has(l[b])) f++; } return f; };
    while (left.size) { let best = Infinity, T = []; for (const i of left) { const k = dep[i] + ad[i].size; if (k < best) { best = k; T = [i]; } else if (k === best) T.push(i); } let p = T[0], f = T.length > 1 ? fill(p) : 0; for (let t = 1; t < T.length && f > 0; t++) { const g = fill(T[t]); if (g < f) { f = g; p = T[t]; } }
      left.delete(p); seq.push(p); const l = [...ad[p]]; for (const u of l) { dep[u] = Math.max(dep[u], dep[p] + 1); ad[u].delete(p); for (const w of l) if (w !== u) ad[u].add(w); } }
    return seq;
  }
  function packsOf(N, seq0, adj, placeOf, mat, tab) { // build 387: the exact solve's tables for a plane of N blocks. The blocks go in packs: a pack is blocks that hang together in the order of the elimination, all of whose matrices (their own, and the places to their later neighbors) fit into a
    // workgroup's own memory. There they go a level after the other with a barrier between, and nothing waits for the GPU's main memory. A pack writes what its blocks take from the blocks outside of it, and a pack above reads that. So the packs have levels too, 2 to 4 of them, where the blocks have 26 or 27, and each
    // costs one dispatch down (frame.wgsl's blkP) and one back up (blkU). The solve is exact in any order, so the numbers are the same but for the rounding. seq0: the blocks in that order; adj: their neighbors; placeOf(p, u): the place of the edge between p and u, and 1 when it stands the other way (its row is u's), or none; mat: where the numbers start in blm (vec4s); tab: the words, to which this adds
    const zero = mat.pack, room0 = zero + 9, seq = seq0.filter((p) => p < N), pos = new Int32Array(N), ad = Array.from({ length: N }, (_, b) => new Set([...adj[b]].filter((u) => u < N))), row = new Array(N), kids = Array.from({ length: N }, () => []); // row: a block's later neighbors, in order. Its first one is its parent
    seq.forEach((p, i) => { pos[p] = i; }); for (const p of seq) { const l = [...ad[p]].sort((a, b) => pos[a] - pos[b]); row[p] = l; for (const u of l) { ad[u].delete(p); for (const w of l) if (w !== u) ad[u].add(w); } if (l.length) kids[l[0]].push(p); }
    const of = new Int32Array(N), deep = new Int32Array(N), C = []; // from the first block on: a block joins the packs of its highest children if they all fit, or else it starts a pack above them. So each block stands as low as it can. deep: its level within the pack
    for (const p of seq) { const L = Math.max(-1, ...kids[p].map((k) => C[of[k]].lev)), up = kids[p].filter((k) => C[of[k]].lev === L), T = [...new Set(up.map((k) => of[k]))], d = 1 + Math.max(-1, ...up.map((k) => deep[k])), m = 1 + row[p].length; if (m > PACK) throw new Error('a block of the coarse correction has ' + m + ' matrices, and a pack takes ' + PACK);
      if (L >= 0 && d < DEEP && m + T.reduce((s, c) => s + C[c].m, 0) <= PACK) { const t = C[T[0]]; for (const c of T.slice(1)) { for (const q of C[c].own) { of[q] = T[0]; t.own.push(q); } t.m += C[c].m; C[c].m = 0; } t.own.push(p); t.m += m; of[p] = T[0]; deep[p] = d; } else { of[p] = C.length; C.push({ own: [p], m: m, lev: L + 1 }); } }
    const live = C.filter((c) => c.m > 0), nl = 1 + Math.max(...live.map((c) => c.lev)), levs = []; for (let l = 0; l < nl; l++) { const W = []; for (const c of live.filter((c) => c.lev === l).sort((a, b) => b.m - a.m)) { let w = W.find((x) => x.m + c.m <= PACK); if (!w) W.push(w = { m: 0, own: [] }); w.m += c.m; w.own.push(...c.own); } levs.push(W); } // small packs of a level share a workgroup
    const put = (l) => { const a = tab.length; for (const v of l) tab.push(v); return a; }, task = (w, l) => [w + 65536 * l.length, l[0], l.length > 1 ? l[1] : 0, l.length > 2 ? put(l.slice(2)) : 0]; // a task: its target (256: a block's own matrix, 512: and its factor after it), its count of pairs, the first two pairs, and where the others start
    const gives = new Map(), all = levs.flat(); let ng = 0, nk = 0; // gives: a target -> what the packs below give it
    for (const w of all) {
      w.own.sort((a, b) => deep[a] - deep[b] || pos[a] - pos[b]); const at0 = new Map(), at1 = new Map(), slots = [], lv = [], out = new Map(); // the matrices: a block's own and then its row, the blocks by their levels
      for (const p of w.own) { while (lv.length <= deep[p]) lv.push({ from: slots.length, to: 0, T: new Map() }); at0.set(p, slots.length); slots.push([p, p]); for (const u of row[p]) { at1.set(p * N + u, slots.length); slots.push([p, u]); } lv[deep[p]].to = slots.length; }
      for (const p of w.own) { const l = row[p], s = at0.get(p) + 1; for (let a = 0; a < l.length; a++) for (let b = a; b < l.length; b++) { const T = at0.has(l[a]) ? lv[deep[p]].T : out, key = l[a] * N + l[b]; if (!T.has(key)) T.set(key, []); T.get(key).push(s + a + 256 * (s + b) + 65536 * at0.get(p)); } } // a pair: two places of a block's row, and the block's own matrix
      const by = (a, b) => b[1].length - a[1].length || a[0] - b[0], words = []; for (const [l, v] of lv.entries()) { const r = [...v.T].sort(by).flatMap(([key, q]) => { const a = Math.floor(key / N), own = a === key % N; return task(own ? at0.get(a) + 256 + (deep[a] === l + 1 ? 512 : 0) : at1.get(key), q); }), u = put(r); words.push(v.from, v.to, u, u + r.length); }
      const give = []; for (const [key, q] of out) for (let i = 0; i < q.length; i += SHARE) give.push([key, q.slice(i, i + SHARE)]); give.sort(by); const g0 = put(give.flatMap(([key, q]) => task(Math.floor(key / N) === key % N ? 256 : 0, q))), l0 = put(words), gets = slots.map(([p, u]) => gives.get(p * N + u) || []), s0 = tab.length, lists = [];
      give.forEach(([key], i) => { if (!gives.has(key)) gives.set(key, []); gives.get(key).push(ng + i); }); const s1 = s0 + 4 * slots.length + 4;
      const rows = slots.flatMap(([p, u], i) => { const own = p === u, e = own ? null : placeOf(p, u), c = s1 + lists.length, near = row[p].filter((q) => at0.has(q)).length; for (const k of gets[i]) lists.push(room0 + 9 * k); if (gets[i].length % 2) lists.push(zero); if (own && p >= IN) throw new Error('block ' + p + ' has no room in a pack\'s word');
        return [own ? mat.diag + 7 * p : e ? mat.slot + 9 * e[0] : zero, c, own ? OWNS + (deep[p] === 0 ? FACS : 0) + OUT * (row[p].length - near) + IN * near + p : at0.get(p) + 256 * (at0.has(u) ? at0.get(u) : 255) + (e && e[1] ? TURN : 0), u]; }); // a matrix: where it stands in blm (nine zeros: no link crosses there); where the list of what the packs below give it starts (an even count, with the zeros); its word (a block's own: its number, how many of its row's places have their neighbor in the pack, and then how many outside; a place: its block's own matrix, and its later neighbor's in the pack, or 255, and TURN for an edge that stands the other way); that neighbor
      put(rows); put([0, s1 + lists.length, 0, 0]); put(lists); w.head = [slots.length + 256 * lv.length, s0, l0, g0, give.length, room0 + 9 * ng, nk, 0]; ng += give.length; nk += slots.length; }
    const last = levs[nl - 1], alone = last.length === 1, levels = levs.map((W) => ({ at: put(W.flatMap((w) => { w.head[0] += alone && w === last[0] ? 65536 : 0; w.head[6] = room0 + 9 * (ng + w.head[6]); return w.head; })), n: W.length })); // a pack's head: its count of matrices, of levels, and 1 for the one at the top, which goes back up at once; its matrices, its levels, its tasks on the way out and their count, where these write, and where its matrices wait for the way back (in blm)
    return { blocks: N, levels: levels, alone: alone, room: 9 * (1 + ng + nk) };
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
    const ns = row.length, mat = { join: nb, diag: nb + n, y: nb + n + 7 * nb, edge: nb + n + 9 * nb, slot: nb + n + 9 * nb + 7 * edges.length }; mat.hold = mat.slot + 9 * ns; mat.fac = mat.hold + 7 * nb; mat.z = mat.fac + 7 * nb; mat.pack = mat.z + 2 * nb; /* (build 373: fac and z, each block's factor's inverse (7) and its right side times that (2), as its matrix stands) */ // where the GPU's matrices start (vec4s): each block's own piece; each joint's 1 when it takes part; the blocks' own matrices (7 each) and right sides (2); the edges' stiffness (7); the places (9); each block's links to joints that take no part (7)
    { const most = (l, n, m) => { const out = []; for (let i = 0; i < l.length; i += 64 * n) { let q = 0; for (let k = 0; k < 64; k++) q = Math.max(q, m(i + k * n)); out.push(q); } return out; }; put('most', most(lanes, 3, (i) => lanes[i + 2]).concat(most(own, 2, (i) => (own[i + 1] >> 8) & 255))); } // build 392: the most lanes that one edge has in each of blkK's workgroups, and one block in each of blkD's, for the turns of the sums in the step of build 400. Build 410: its successor adds up without them, so this table goes with particle/before.*
    const packs = [], line = queue(adj), edgeOf = (p, u) => { const a = place.get(p * nb + u), b = place.get(u * nb + p); return eOf.has(a) ? [a, 0] : eOf.has(b) ? [b, 1] : null; }; for (let c = 0; c < nz; c++) { const N = kb.filter((k) => k <= c).length; packs.push(c && packs[c - 1].blocks === N ? packs[c - 1] : packsOf(N, line, adj, edgeOf, mat, tab)); } mat.size = mat.pack + Math.max(...packs.map((q) => q.room)); // build 387: the packs, for each size of the plane its own. The sizes share the packs' numbers, since a step works on one size
    return { nb: nb, ne: edges.length, ns: ns, nw: lanes.length / 192, nl: E.levels.length, sizes: ends.map((e, c) => { let l = E.levels.length; while (l > 0 && [0, 2, 4].every((k) => e[6 * (l - 1) + k] === e[6 * (l - 1) + k + 1])) l--; return { blocks: kb.filter((k) => k <= c).length, lanes: laneK.filter((k) => k <= c).length, levels: l, ends: e, backs: backs[c], owns: owns.filter((k) => k <= c).length }; }), packs: packs, of: of, name: R.name, joints: joints, tab: Uint32Array.from(tab), at: at, mat: mat, ops: con.length / 2, colors: colors(St), whisk: whisker(St), most: Math.max(...joints.map((l) => l.length)), DIAG: DIAG, FRESH: FRESH };
  }
  function of(St) { return St.blocks || (St.blocks = make(St)); } // a frame's tables, made once
  // ---- the solve on the CPU, in f64, by the same tables as the GPU's (test/cpu_step.js) ----
  function room(B) { const q = Math.max(...B.packs.map((p) => p.room)) / 9; return { D: new Float64Array(36 * B.nb), Y: new Float64Array(6 * B.nb), S: new Float64Array(36 * B.ns), G: new Float64Array(36 * q), H: new Float64Array(6 * q), A: new Float64Array(36 * PACK), z: new Float64Array(6 * PACK), L: new Float64Array(36), W: new Float64Array(36) }; } // the blocks' own matrices, their right sides (and the answers), the places; then what stands between the packs (matrices, right sides), and one pack's
  function low(D, o, L) { // the inverse of the Cholesky factor of the 6 by 6 matrix at D[o..], in its place
    L.fill(0);
    for (let j = 0; j < 6; j++) { let s = D[o + j * 7]; for (let k = 0; k < j; k++) s -= L[j * 6 + k] * L[j * 6 + k]; const d = Math.sqrt(Math.max(s, 1e-300)); L[j * 7] = d; for (let i = j + 1; i < 6; i++) { let t = D[o + i * 6 + j]; for (let k = 0; k < j; k++) t -= L[i * 6 + k] * L[j * 6 + k]; L[i * 6 + j] = t / d; } }
    for (let c = 0; c < 6; c++) for (let r = 0; r < 6; r++) { if (r < c) { D[o + r * 6 + c] = 0; continue; } let s = r === c ? 1 : 0; for (let k = c; k < r; k++) s -= L[r * 6 + k] * D[o + k * 6 + c]; D[o + r * 6 + c] = s / L[r * 7]; }
  }
  function solve(B, M, c) { // the exact solve of all blocks, pack by pack (build 387; frame.wgsl's blkP and blkU): D and S hold the matrix, Y the right side, and Y the answer afterwards. c: the tables of that size of the plane (none: the whole one's)
    const P = B.packs[c === undefined ? B.packs.length - 1 : c], T = B.tab, mt = B.mat, D = M.D, Y = M.Y, S = M.S, G = M.G, H = M.H, A = M.A, z = M.z, W = M.W, n = P.levels.length;
    const less = (o, y, j, t) => { for (let r = 0; r < 6; r++) { let v = 0; for (let k = 0; k < 6; k++) v += A[o + 6 * r + k] * y[j + k]; z[t + r] -= v; } }; // off the right side at t the matrix at o times y[j..]
    const factor = (i) => { const o = 36 * i, t = 6 * i; low(A, o, M.L); for (let r = 5; r >= 0; r--) { let v = 0; for (let k = 0; k <= r; k++) v += A[o + 6 * r + k] * z[t + k]; z[t + r] = v; } }; // a block's factor's inverse in the place of its own matrix, and its right side times that
    const takes = (o, X, i, y, j) => { const w0 = T[o], m = w0 >>> 16; for (let q = 0; q < m; q++) { const w = q < 2 ? T[o + 1 + q] : T[T[o + 3] + q - 2], a = 36 * (w & 255), b = 36 * ((w >> 8) & 255), p = 6 * ((w >> 16) & 255); // one task: off a matrix, and off its right side, what the blocks that go take from it
      for (let r = 0; r < 6; r++) { for (let e = 0; e < 6; e++) X[i + 6 * r + e] -= A[a + r] * A[b + e] + A[a + 6 + r] * A[b + 6 + e] + A[a + 12 + r] * A[b + 12 + e] + A[a + 18 + r] * A[b + 18 + e] + A[a + 24 + r] * A[b + 24 + e] + A[a + 30 + r] * A[b + 30 + e]; if (w0 & 256) for (let k = 0; k < 6; k++) y[j + r] -= A[a + 6 * k + r] * z[p + k]; } } };
    for (let l = 0; l < n; l++) for (let g = 0; g < P.levels[l].n; g++) { const h = P.levels[l].at + 8 * g, m = T[h] & 255, deep = (T[h] >> 8) & 255, s0 = T[h + 1], l0 = T[h + 2]; // down
      for (let i = 0; i < m; i++) { const s = s0 + 4 * i, w = T[s + 2], o = 36 * i, own = w >= OWNS; if (own) { const b = w & (IN - 1); for (let k = 0; k < 36; k++) A[o + k] = D[36 * b + k]; for (let k = 0; k < 6; k++) z[6 * i + k] = Y[6 * b + k]; } else if (T[s] === mt.pack) A.fill(0, o, o + 36); else { const b = 4 * (T[s] - mt.slot); if (w & TURN) for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) A[o + 6 * r + k] = S[b + 6 * k + r]; else for (let k = 0; k < 36; k++) A[o + k] = S[b + k]; }
        for (let q = T[s + 1]; q < T[s + 5]; q++) { const e = (T[q] - mt.pack) / 9; if (!e) continue; for (let k = 0; k < 36; k++) A[o + k] += G[36 * e + k]; if (own) for (let k = 0; k < 6; k++) z[6 * i + k] += H[6 * e + k]; } if (own && w & FACS) factor(i); }
      for (let v = 0; v < deep; v++) { const L = l0 + 4 * v; for (let i = T[L]; i < T[L + 1]; i++) { const w = T[s0 + 4 * i + 2], p = 36 * (w & 255), o = 36 * i; if (w >= OWNS) continue; for (let k = 0; k < 6; k++) { for (let r = 0; r < 6; r++) { let x = 0; for (let q = 0; q <= r; q++) x += A[p + 6 * r + q] * A[o + 6 * q + k]; W[r] = x; } for (let r = 0; r < 6; r++) A[o + 6 * r + k] = W[r]; } }
        for (let t = T[L + 2]; t < T[L + 3]; t += 4) { const i = T[t] & 255; takes(t, A, 36 * i, z, 6 * i); if (T[t] & 512) factor(i); } }
      if (T[h] >>> 16) { back(h, m, deep, s0, l0); continue; } const g0 = T[h + 3], c0 = (T[h + 5] - mt.pack) / 9, k0 = (T[h + 6] - mt.pack) / 9;
      for (let t = 0; t < T[h + 4]; t++) { G.fill(0, 36 * (c0 + t), 36 * (c0 + t + 1)); H.fill(0, 6 * (c0 + t), 6 * (c0 + t + 1)); takes(g0 + 4 * t, G, 36 * (c0 + t), H, 6 * (c0 + t)); } for (let k = 0; k < 36 * m; k++) G[36 * k0 + k] = A[k]; for (let k = 0; k < 6 * m; k++) H[6 * k0 + k] = z[k]; }
    for (let l = P.alone ? n - 2 : n - 1; l >= 0; l--) for (let g = 0; g < P.levels[l].n; g++) { const h = P.levels[l].at + 8 * g, m = T[h] & 255, s0 = T[h + 1], k0 = (T[h + 6] - mt.pack) / 9; for (let k = 0; k < 36 * m; k++) A[k] = G[36 * k0 + k]; for (let k = 0; k < 6 * m; k++) z[k] = H[6 * k0 + k]; // and back up
      for (let i = 0; i < m; i++) { const w = T[s0 + 4 * i + 2]; if (w < OWNS && ((w >> 8) & 255) === 255) less(36 * i, Y, 6 * T[s0 + 4 * i + 3], 6 * (w & 255)); } back(h, m, (T[h] >> 8) & 255, s0, T[h + 2]); }
    function back(h, m, deep, s0, l0) { for (let v = deep - 1; v >= 0; v--) { const from = T[l0 + 4 * v], to = T[l0 + 4 * v + 1]; for (let i = from; i < to; i++) { const w = T[s0 + 4 * i + 2]; if (w < OWNS) continue; const b = 6 * (w & (IN - 1)); for (let r = 0; r < 6; r++) { let x = 0; for (let k = r; k < 6; k++) x += A[36 * i + 6 * k + r] * z[6 * i + k]; Y[b + r] = x; } for (let r = 0; r < 6; r++) z[6 * i + r] = Y[b + r]; }
      for (let i = 0; i < from; i++) { const w = T[s0 + 4 * i + 2], k = (w >> 8) & 255; if (w < OWNS && k >= from && k < to) less(36 * i, z, 6 * k, 6 * (w & 255)); } } }
  }
  return { PACK: PACK, DEEP: DEEP, of: of, make: make, room: room, solve: solve, colors: colors, whisker: whisker, blocksOf: blocksOf };
})();
