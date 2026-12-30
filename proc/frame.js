// A build becomes a live structure (spec 5.1, call A): every joint a point mass with a turn that carries no mass, every stick a stiff
// link whose glued ends bend against their joints' turns and which twists between them, and every paper square two diagonal ties and four glued edges.
// The build format's helpers (stickMap, skinCorners, hullSticks, hullsOf) are build 94's (flight.js lines 2360 to 2406), ported as they are.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.frame = (function () {
  'use strict';
  const PHYS = FBF.PHYS, add = FBF.vec.add, sub = FBF.vec.sub, mul = FBF.vec.mul, len = FBF.vec.len, cross = FBF.vec.cross;
  const KIND = { stick: 0, tie: 1 };
  const stickMaps = new WeakMap();
  function stickMap(B) { // a build's sticks by id, kept with its list of sticks (build 86: a search through every stick for each corner cost a quarter of a rebuild)
    let e = stickMaps.get(B.sticks);
    if (!e || e.n !== B.sticks.length) { const m = new Map(); for (const s of B.sticks) if (!m.has(s.id)) m.set(s.id, s); e = { n: B.sticks.length, m: m }; stickMaps.set(B.sticks, e); } // a stick added to the list builds it again
    return e.m;
  }
  function skinCorners(B, skin) { // the loop's four corners in order, or null when the sticks no longer close it
    const byId = stickMap(B), S = skin.sticks.map((id) => byId.get(id)), tol = PHYS.build.joint, same = (p, q) => len(sub(p, q)) < tol;
    if (skin.free) { // a flap's strip (Tony, 2026-12-11): paper on three sticks in this order: a spar, the root (the square's trailing stick), the other spar. Its fourth edge, from tip to tip, is free
      if (S.length !== 3 || S.some((s) => !s)) return null;
      const onA = same(S[1].a, S[0].a) || same(S[1].a, S[0].b), ra = onA ? S[1].a : S[1].b, rb = onA ? S[1].b : S[1].a; // the root's end on the first spar, and its other end
      if (!(same(ra, S[0].a) || same(ra, S[0].b)) || !(same(rb, S[2].a) || same(rb, S[2].b))) return null;
      return [same(ra, S[0].a) ? S[0].b : S[0].a, ra, rb, same(rb, S[2].a) ? S[2].b : S[2].a]; // a tip, the root's two ends, the other tip: edge 3 is the free one
    }
    if (S.length !== 4 || S.some((s) => !s)) return null;
    const pts = [S[0].a, S[0].b], used = [0];
    for (let k = 0; k < 3; k++) {
      const last = pts[pts.length - 1];
      let found = -1;
      for (let i = 1; i < 4 && found < 0; i++) {
        if (used.indexOf(i) >= 0) continue;
        if (same(S[i].a, last)) { pts.push(S[i].b); found = i; } else if (same(S[i].b, last)) { pts.push(S[i].a); found = i; }
      }
      if (found < 0) return null;
      used.push(found);
    }
    return same(pts[4], pts[0]) ? pts.slice(0, 4) : null;
  }
  function hullSticks(B) { // the sticks the Hull tool marked, or (in a build with none marked) the sticks along the middle, lengthwise
    const marked = B.sticks.filter((s) => s.hull);
    return marked.length ? marked : B.sticks.filter((s) => Math.abs(s.a[0]) <= 0.001 && Math.abs(s.b[0]) <= 0.001 && Math.abs(s.b[1] - s.a[1]) >= Math.abs(s.b[2] - s.a[2]));
  }
  function hullsOf(B) { // joined chains of hull sticks 80 mm long or more; each carries a band and a prop at its front, left to right
    const H = hullSticks(B), tol = PHYS.build.joint, seen = new Set(), out = [];
    const joined = (s, t) => [s.a, s.b].some((p) => len(sub(p, t.a)) < tol || len(sub(p, t.b)) < tol);
    const idx = new Map(H.map((s, i) => [s, i])), grid = new Map(), cell = (v) => Math.floor(v / (4 * tol)) + 512, gk = (p) => (cell(p[0]) & 1023) | ((cell(p[1]) & 1023) << 10) | ((cell(p[2]) & 1023) << 20);
    for (const s of H) for (const p of [s.a, s.b]) { const k = gk(p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
    const near = (s) => { const c = new Set(); for (const p of [s.a, s.b]) { const x = cell(p[0]), y = cell(p[1]), z = cell(p[2]); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const L = grid.get(((x + a) & 1023) | (((y + b) & 1023) << 10) | (((z + d) & 1023) << 20)); if (L) for (const t of L) c.add(t); } } return Array.from(c).sort((u, v) => idx.get(u) - idx.get(v)); };
    for (const s0 of H) {
      if (seen.has(s0)) continue;
      const g = [s0]; seen.add(s0);
      for (let k = 0; k < g.length; k++) for (const t of near(g[k])) if (!seen.has(t) && joined(g[k], t)) { seen.add(t); g.push(t); }
      let ymax = -Infinity, ymin = Infinity;
      for (const s of g) for (const p of [s.a, s.b]) { ymax = Math.max(ymax, p[1]); ymin = Math.min(ymin, p[1]); }
      const fr = []; // the joints across the front: a chain has one, a truss body three
      for (const s of g) for (const p of [s.a, s.b]) if (p[1] > ymax - 0.001 && !fr.some((q) => len(sub(q, p)) < tol)) fr.push(p);
      const front = mul(fr.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / fr.length);
      if (ymax - ymin >= 0.08 - 1e-6) out.push({ sticks: g, front: front, back: [front[0], ymin, front[2]], length: ymax - ymin, frontPts: fr, key: Math.round(front[0] * 1e4) + ':' + Math.round(front[2] * 1e4) });
    }
    return out.sort((a, b) => a.front[0] - b.front[0]);
  }

  function sizeOf(fm, nf) { for (let f = 0; f < nf; f++) if ((fm >>> f) & 1) return f; return nf - 1; } // build 253: the size of a part or a joint of a plane of nf forms, from its forms as bits: the first form that has it (each form holds more joints than the one before). What the longer planes alone have counts to the last
  function joints(B) { // the stick ends merged into joints within the joint tolerance, in the order build 94's frame finds them (flight.js frameOfGen)
    const tol = PHYS.build.joint, pts = [], grid = new Map(), cell = (v) => Math.floor(v / (4 * tol)) + 512, gk = (x, y, z) => (x & 1023) | ((y & 1023) << 10) | ((z & 1023) << 20);
    const find = (p) => { const cx = cell(p[0]), cy = cell(p[1]), cz = cell(p[2]); let best = -1; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = grid.get(gk(cx + a, cy + b, cz + c)); if (L) for (const i of L) { if (best >= 0 && i >= best) continue; const q = pts[i]; if (Math.abs(q[0] - p[0]) < tol && Math.abs(q[1] - p[1]) < tol && Math.abs(q[2] - p[2]) < tol) best = i; } } return best; };
    const at = (p) => { const i = find(p); if (i >= 0) return i; pts.push(p.slice()); const k = gk(cell(p[0]), cell(p[1]), cell(p[2])); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(pts.length - 1); return pts.length - 1; };
    if (B.forms > 1) { const all = (1 << B.forms) - 1; for (const s of B.sticks) if ((s.fm & all) === all) { at(s.a); at(s.b); } } // build 205, a plane of forms: the joints that every form has come first. A piece's label is its least joint, so the plane's label is a joint that no change of form takes off (test/cpu_step.js's takePart)
    const ends = B.sticks.map((s) => [at(s.a), at(s.b)]);
    return { pts: pts, ends: ends, find: find };
  }

  function make(B) { // the live structure of a build (call A): joints (rest place, mass), sticks (two joints, rest length, stiffness, rest direction), paper ties, and the glue's stiffness
    // Build 205, a plane of forms (proc/grow.js): the frame holds the parts of every form. fmP: each part's forms as bits (a stick k at k, a paper square s at sticks + s), and fmJ: each joint's, those of its
    // sticks. One bit (1) when the build has one form. The frame's mass and its balance point are the last form's, and its origin lies on the design's middle line
    const NF = B.forms > 1 ? B.forms : 1, LB = 1 << (NF - 1), fmOf = (q) => (NF > 1 ? q.fm : 1);
    const C = PHYS.build, a = C.stick.width, J = joints(B), n = J.pts.length, mass = new Float64Array(n), S = [], T = [], Q = [], sOf = new Map(), idOf = new Map();
    const lump = new Float64Array(n), shS = [], shQ = [], last = NF > 1 ? new Float64Array(n) : mass; // build 170: each joint's own weights, and each stick's and each square's share of its mass at each of its ends or corners (masses below). last (build 205): each joint's mass in the last form
    const dist = (i, j) => len(sub(J.pts[i], J.pts[j]));
    B.sticks.forEach((s, si) => { // a stick: half its mass on each end; a stiff link of wood in series with its glue blob
      const m = s.wire ? C.gear.wireMass * len(sub(s.b, s.a)) : C.stick.mass * len(sub(s.b, s.a)) / C.stick.length, e = J.ends[si]; // (build 165: a link of the gear's wire has the wire's mass)
      if (!idOf.has(s.id)) idOf.set(s.id, si);
      mass[e[0]] += m / 2; mass[e[1]] += m / 2; if (NF > 1 && (fmOf(s) & LB)) { last[e[0]] += m / 2; last[e[1]] += m / 2; }
      if (e[0] === e[1] || dist(e[0], e[1]) < 1e-6) { lump[e[0]] += m / 2; lump[e[1]] += m / 2; return; } // (build 170: a stick that is no link weighs on its joint as the joint's own)
      sOf.set(si, S.length); S.push([e[0], e[1], dist(e[0], e[1]) / (C.wood * a * a) + C.glue.t / (C.glue.E * a * a), si]); shS.push(m / 2);
    });
    B.skins.forEach((k, ki) => { // a paper square: a quarter of its mass on each corner, two diagonal ties that carry its shear, and its four glued edges (each a stick)
      const q = skinCorners(B, k); if (!q) return;
      const nd = q.map((p) => J.find(p)); if (nd.some((i) => i < 0)) return;
      const area = 0.5 * len(cross(sub(q[2], q[0]), sub(q[3], q[1])));
      for (const i of nd) mass[i] += C.paper * area / 4; if (NF > 1 && (fmOf(k) & LB)) for (const i of nd) last[i] += C.paper * area / 4;
      const own = () => { for (const i of nd) lump[i] += C.paper * area / 4; }; // (build 170: a square with no ties weighs on its corners as their own)
      if (dist(nd[0], nd[2]) <= 1e-6 || dist(nd[1], nd[3]) <= 1e-6) { own(); return; } // a square folded onto itself carries nothing
      const ed = [0, 1, 2, 3].map((e) => { const p = nd[e], r = nd[(e + 1) % 4]; for (const id of k.sticks) { const si = idOf.get(id), E2 = J.ends[si]; if (sOf.has(si) && ((E2[0] === p && E2[1] === r) || (E2[0] === r && E2[1] === p))) return sOf.get(si); } return -1; }); // edge e runs from corner e to corner e + 1
      if (ed.some((x, e) => x < 0 && !(k.free && e === 3))) { own(); return; } // every edge on its stick, but a strip's free edge (edge 3), which has none
      T.push([nd[0], nd[2], 1 / C.paperShear, ki], [nd[1], nd[3], 1 / C.paperShear, ki]); shQ.push(C.paper * area / 4); // its ties in a pair: a square's ties are links nS + 2 s and nS + 2 s + 1
      Q.push({ c: nd, e: ed, free: !!k.free, top: !!k.top, part: k.part, fm: fmOf(k) });
    });
    // props (build 156): each hull's front joints, left to right. A prop pulls there (proc/grown.js's pull, particle/frame.wgsl's airJ). Build 205: a build may name its props (proc/grow.js's props), each with
    // its joint, its hull and its forms (propF). Build 209: the right hull has two, at its fuselage's nose (nose) and at its hub on the wing. propTwin: for a hub, the prop at the nose of the same hull's
    // fuselage, which goes before it while both stand (proc/grown.js's pulls), or -1. propIn: how far a prop's joint lies over the middle of its truss: 1 on a fuselage's top chord, 0 at a hub
    const PL = B.props ? B.props.slice().sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1]) : null, hulls = PL ? null : hullsOf(B), props = [], propF = PL ? PL.map(fmOf) : hulls.map(() => 1), propTwin = (PL || hulls).map((q) => (PL && !q.nose ? PL.findIndex((r) => r !== q && r.of === q.of && r.nose) : -1)), propIn = (PL || hulls).map((q) => (PL && !q.nose ? 0 : 1));
    for (const h of PL || hulls) { const fr = (PL ? [h.at] : h.frontPts).map((p) => J.find(p)).filter((i) => i >= 0); props.push(fr); for (const i of fr) { const w = ((B.propMass || C.prop) + C.wheel) / Math.max(1, fr.length); mass[i] += w; lump[i] += w; if (NF > 1 && (fmOf(h) & LB)) last[i] += w; } } // a prop and the hamster's wheel at each hull's front
    let noseJ = -1; props.forEach((fr, e) => { if (fr.length && (propF[e] & 1) && (noseJ < 0 || Math.abs(J.pts[fr[0]][0]) < Math.abs(J.pts[noseJ][0]) - 1e-6)) noseJ = fr[0]; }); // build 241: the middle hull's nose, where easy mode's weight sits: the front joint of the start form's prop
    const wheels = []; for (const l of B.lumps || []) { const i = J.find(l.at); if (i >= 0) { mass[i] += l.mass; lump[i] += l.mass; if (NF > 1 && (fmOf(l) & LB)) last[i] += l.mass; if (l.wheel) wheels.push(i); } } // build 165: the build's weights at their joints (the gear's wheels), and the wheels' joints
    let M = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < n; i++) { M += last[i]; cx += last[i] * J.pts[i][0]; cy += last[i] * J.pts[i][1]; cz += last[i] * J.pts[i][2]; }
    cx = NF > 1 ? 0 : cx / M; cy /= M; cz /= M;
    const nS = S.length, nT = T.length, nL = nS + nT, pos = new Float32Array(n * 4), vel = new Float32Array(n * 4);
    let xmin = Infinity; for (let i = 0; i < n; i++) xmin = Math.min(xmin, J.pts[i][0]);
    for (let i = 0; i < n; i++) { pos[i * 4] = J.pts[i][0] - cx; pos[i * 4 + 1] = J.pts[i][1] - cy; pos[i * 4 + 2] = J.pts[i][2] - cz; pos[i * 4 + 3] = 1 / mass[i]; vel[i * 4 + 3] = J.pts[i][0] < xmin + 0.03 ? 1 : 0; } // the rest places about the balance point, as the GPU holds them (f32); w marks the left wing tip, which a touch kicks (M1's stand-in input)
    const lnk = new Uint32Array(nL * 4), lf = new Float32Array(lnk.buffer), lne = new Float32Array(nL * 4), L64 = new Float64Array(nL), k64 = new Float64Array(nL), e64 = new Float64Array(nS * 3), part = [], of = [], deg = new Uint32Array(n);
    const all = S.concat(T);
    for (let k = 0; k < nL; k++) { // a link: its joints, its rest length (f32 bits) and its kind; then its rest direction (sticks) and its stiffness
      const l = all[k], i = l[0], j = l[1], dx = pos[j * 4] - pos[i * 4], dy = pos[j * 4 + 1] - pos[i * 4 + 1], dz = pos[j * 4 + 2] - pos[i * 4 + 2], r = Math.sqrt(dx * dx + dy * dy + dz * dz);
      lnk[k * 4] = i; lnk[k * 4 + 1] = j; lf[k * 4 + 2] = r; lnk[k * 4 + 3] = k < nS ? KIND.stick : KIND.tie;
      L64[k] = r; k64[k] = 1 / Math.fround(l[2]); lne[k * 4 + 3] = k64[k]; deg[i]++; deg[j]++;
      if (k < nS) { e64[k * 3] = dx / r; e64[k * 3 + 1] = dy / r; e64[k * 3 + 2] = dz / r; lne[k * 4] = dx / r; lne[k * 4 + 1] = dy / r; lne[k * 4 + 2] = dz / r; part.push(B.sticks[l[3]].part); of.push(B.sticks[l[3]].of === undefined ? -1 : B.sticks[l[3]].of); }
    }
    const across = new Float64Array(nT), acrossM = new Float64Array(nT); for (let t = 0; t < nT; t++) { const L = L64[nS + t]; across[t] = Math.fround(1 / (L / (C.wood * a * a) + C.glue.t / (C.glue.E * a * a)) / k64[nS + t]); acrossM[t] = 0.5 * C.stick.mass * L / C.stick.length; lne[(nS + t) * 4] = across[t]; } // build 221 (proc/energy.js's ACROSS): for each paper tie, a stick on its length: its stiffness over the tie's (lne's x too, for the GPU's glue0), and half its mass
    const mshare = new Float64Array(nL); for (let k = 0; k < nL; k++) mshare[k] = k < nS ? shS[k] : shQ[(k - nS) >> 1]; // build 170: a stick's half of its mass at each end, a paper tie's quarter of its square's paper at each of its two corners
    const inc = new Uint32Array(n + 1 + 2 * nL), fill = new Uint32Array(n); let o = n + 1;
    for (let j = 0; j < n; j++) { inc[j] = o; o += deg[j]; } inc[n] = o;
    for (let k = 0; k < nL; k++) { const i = lnk[k * 4], j = lnk[k * 4 + 1]; inc[inc[i] + fill[i]++] = k * 2; inc[inc[j] + fill[j]++] = k * 2 + 1; } // a joint's links in a fixed order (entry = link * 2 + the joint's end), so its sums repeat bit for bit
    // Build 166: each prop's band spar, the truss of its hull's chain: the chain's sticks and every stick of the chain's parts joined to them through each other (the matchstick plane: its hull's
    // whole keel; a boom's truss on the older stages). The band runs along it from the prop's hook at the front to the rear hook at the chain's back (spec 9.2: a longer hull section gives its
    // motor more torque), so a prop pulls once every stick of its spar is built (proc/grown.js's props, particle/frame.wgsl's airJ, test/cpu_air.js's forces)
    // Build 205: a prop that its build names has the sticks of its hull's keel that stand in every one of its forms. So the right hull's prop at its long nose does not pull before the nose stands
    const sIx = new Map(B.sticks.map((s, i) => [s, i])), keels = PL ? PL.map((q) => { const f = fmOf(q), out = []; for (let k = 0; k < nS; k++) { const s = B.sticks[S[k][3]]; if (s.part === 'keel' && s.of === q.of && (fmOf(s) & f) === f) out.push(k); } return Int32Array.from(out); }) : hulls.map((h) => {
      const parts = new Set(), seen = new Uint8Array(nS), q = [];
      for (const s of h.sticks) { const k = sOf.get(sIx.get(s)); if (k === undefined || seen[k]) continue; seen[k] = 1; q.push(k); parts.add(part[k]); }
      for (let a = 0; a < q.length; a++) for (const j of [lnk[q[a] * 4], lnk[q[a] * 4 + 1]]) for (let e = inc[j]; e < inc[j + 1]; e++) { const k = inc[e] >> 1; if (k < nS && !seen[k] && parts.has(part[k])) { seen[k] = 1; q.push(k); } }
      return Int32Array.from(q.sort((a, b) => a - b));
    });
    const fmP = new Uint32Array(nS + Q.length), fmJ = new Uint32Array(n), wingJ = new Uint8Array(n); // build 205: the forms of each part and of each joint (build 223: with the longer planes past them, proc/grow.js), and the joints of the wing's own sticks (proc/grown.js's split)
    for (let k = 0; k < nS; k++) { const f = fmOf(B.sticks[S[k][3]]); fmP[k] = f; for (const e of [0, 1]) { fmJ[S[k][e]] |= f; if (part[k] === 'wing') wingJ[S[k][e]] = 1; } }
    Q.forEach((q, s2) => { fmP[nS + s2] = q.fm; });
    // Build 253, the plane's sizes (the phone's log of build 247: a step of the start plane took as long as one of the whole plane, since the frame holds every form's parts). keyJ, keyP: the size of each joint and of each part. sizes: for each size, how many joints, sticks and paper squares a plane of that size has at the
    // most, the first ones of each table: the design lists its parts by their size (proc/grow.js), and a joint has the size of its first stick. A step on the GPU works on the size that stands alone (particle/engine.js, proc/stands.js's sizeAt)
    const keyJ = Uint8Array.from(fmJ, (f) => sizeOf(f, NF)), keyP = Uint8Array.from(fmP, (f) => sizeOf(f, NF)), sizes = [], upTo = (l, a, b, c) => { let q = a; while (q < b && l[q] <= c) q++; for (let i = q; i < b; i++) if (l[i] <= c) throw new Error('the frame: its parts do not stand in the order of their sizes'); return q - a; };
    for (let c = 0; c < NF; c++) sizes.push({ joints: upTo(keyJ, 0, n, c), sticks: upTo(keyP, 0, nS, c), squares: upTo(keyP, nS, nS + Q.length, c) });
    // Build 253: die: the number that each link rolls its glue's dice with (share, seam): its place among the links in the design's own order, so the order by size leaves each glued end the strength that it had. A tie's: its square's place. num: the places alone (sticks, then squares), for the GPU (particle/frame.wgsl's numOf)
    const num = new Uint32Array(nS + Q.length), die = new Uint32Array(nL), rank = (l, a) => { l.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]).forEach((q, r) => { num[a + q[1]] = r; }); }, own = (q, i) => (q.at === undefined ? i : q.at);
    rank(S.map((l) => own(B.sticks[l[3]], l[3])), 0); rank(Q.map((q, s2) => own(B.skins[T[2 * s2][3]], T[2 * s2][3])), nS); for (let k = 0; k < nL; k++) die[k] = k < nS ? num[k] : nS + 2 * num[nS + ((k - nS) >> 1)] + ((k - nS) & 1);
    const propOf = new Int32Array(n).fill(-1), propX = props.map((fr, t) => { let x = 0; for (const j of fr) { propOf[j] = t; x += pos[j * 4]; } return fr.length ? x / fr.length : 0; }); // build 167: each joint's prop (-1: none), and each prop's place along the span (the mean of its front joints' x): the share of the pull that the trim gives it lies on it (proc/grown.js's share)
    const kg = C.glue.E * Math.pow(a, 4) / 12 / C.glue.t; // the glue's bending stiffness at a butt joint (N m): build 94's frame model
    const nQ = Q.length, sq = new Uint32Array(nQ * 8), su = new Float64Array(nQ * 16), P3 = (i, c) => pos[i * 4 + c]; // a square: its corners and its edges' sticks (8 a square), and each edge's paper direction at rest and its side (16 a square)
    const out = outsides(Q, P3);
    Q.forEach((s, qi) => {
      for (let e = 0; e < 4; e++) { sq[qi * 8 + e] = s.c[e]; sq[qi * 8 + 4 + e] = s.e[e]; }
      for (let e = 0; e < 4; e++) { // from the edge's middle to the far edge's middle, square to its stick: the way the paper leaves its glue; then the side of the stick's face that the paper covers, as the sign of (e0 x u0) . outside
        if (s.e[e] < 0) continue; // a free edge: no stick, so no glued face (its numbers stay 0)
        const c0 = s.c[e], c1 = s.c[(e + 1) % 4], c2 = s.c[(e + 2) % 4], c3 = s.c[(e + 3) % 4], k = s.e[e], v = [0, 1, 2].map((c) => 0.5 * (P3(c3, c) - P3(c0, c) + P3(c2, c) - P3(c1, c)));
        const d = v[0] * e64[k * 3] + v[1] * e64[k * 3 + 1] + v[2] * e64[k * 3 + 2], w = [0, 1, 2].map((c) => v[c] - d * e64[k * 3 + c]), wl = Math.hypot(w[0], w[1], w[2]);
        for (let c = 0; c < 3; c++) su[qi * 16 + e * 4 + c] = w[c] / wl;
        const r = [e64[k * 3], e64[k * 3 + 1], e64[k * 3 + 2]], x = cross(r, w);
        su[qi * 16 + e * 4 + 3] = x[0] * out.n[qi * 3] + x[1] * out.n[qi * 3 + 1] + x[2] * out.n[qi * 3 + 2] >= 0 ? 1 : -1;
      }
    });
    // The flaps' spars (build 132; spec 9.3): a strip's two spars carry it, and the crease is the strip's root, the trailing stick. A flap's angle turns each spar's rest direction at its root end
    // about the crease: wing and tail strips trailing edge down for a positive angle, fin strips trailing edge toward -x. Each spar belongs to a surface (g: 0 the wing, 2 the tail, 3 the fins),
    // and a wing's spar has its rib, its place along the span in bays from the design's middle line (rib). Build 205: the split between the wing's two halves (FBF.FLAP.split) gives each of them its angle, and
    // the spar at the split takes an angle between the two (so a roll's mirror leaves it flat: Tony's call 1A at build 131). flapWord holds a word for each stick: 0, or for a spar its root end at bit 0 and its place in the table, plus 1,
    // from bit 1. Builds 132 and 133 kept these bits in the link's kind word, and on the phone's GPU the step then went wrong in every slot with contacts (spec 5.7): the kind word is plain again
    const fl = { n: 0, stick: [], end: [], axis: [], g: [], rib: [], tip: [], root: [] }, flapOf = new Int32Array(nS).fill(-1), PJ = (i) => [pos[i * 4], pos[i * 4 + 1], pos[i * 4 + 2]], unitV = (v) => mul(v, 1 / len(v));
    Q.forEach((q) => {
      if (!q.free) return;
      let nr = unitV(cross(sub(PJ(q.c[2]), PJ(q.c[1])), sub(PJ(q.c[0]), PJ(q.c[1])))); if ((q.part === 'fin' ? nr[0] : nr[2]) < 0) nr = mul(nr, -1); // the strip's side: up, or +x on a fin
      for (const [e, root, tip] of [[0, q.c[1], q.c[0]], [2, q.c[2], q.c[3]]]) {
        const k = q.e[e], ax = unitV(cross(nr, unitV(sub(PJ(tip), PJ(root))))); let f = flapOf[k];
        if (f < 0) { f = fl.n++; flapOf[k] = f; fl.stick.push(k); fl.end.push(lnk[k * 4] === root ? 0 : 1); fl.axis.push([0, 0, 0]); fl.tip.push(tip); fl.root.push(root); const x = pos[root * 4]; fl.g.push(q.part === 'wing' ? 0 : q.part === 'tail' ? 2 : 3); fl.rib.push(q.part !== 'wing' || Math.abs(x) <= 1e-4 ? 0 : Math.sign(x) * Math.max(1, Math.min(63, Math.round(Math.abs(x) / C.stick.length)))); } // x: from the design's middle line
        fl.axis[f] = add(fl.axis[f], ax);
      }
    });
    const flapWord = new Uint32Array(nS);
    for (let f = 0; f < fl.n; f++) { fl.axis[f] = unitV(fl.axis[f]); flapWord[fl.stick[f]] = ((f + 1) << 1) | fl.end[f]; }
    const brace = new Uint8Array(nS); for (let k = 0; k < nS; k++) if (B.sticks[S[k][3]].brace) brace[k] = 1; // build 222: the design's braces (proc/grown.js's needs)
    const wire = new Uint8Array(nS); for (let k = 0; k < nS; k++) if (B.sticks[S[k][3]].wire) wire[k] = 1; // build 212: the gear's wires (particle/frame.wgsl's wireOf finds them by their wheel or pin)
    const pins = B.gear && B.gear.pins ? B.gear.pins.map((q) => J.find(q)) : [], gearKind = new Uint8Array(n); for (const j of wheels) gearKind[j] = 1; for (const j of pins) gearKind[j] = 2; // build 176: each joint's way on the ground, 1 a wheel (it rolls along its hull and grips across it), 2 the tail's pin (it drags), 0 the frame
    const cover = new Uint8Array(nQ); for (let s = 0; s < nQ; s++) { const k = [0, 1, 2, 3].map((e) => sq[s * 8 + 4 + e]).find((e) => e < nS), at = (c) => [0, 1, 2, 3].reduce((q, e) => q + pos[sq[s * 8 + e] * 4 + c] / 4, 0); cover[s] = (part[k] === 'tail' || part[k] === 'fin') && at(1) < -0.2 ? 1 : part[k] === 'wing' ? 2 + FBF.weigh.column(at(0)) : 0; if (cover[s]) for (let t = 0; t < 2; t++) lnk[(nS + 2 * s + t) * 4 + 3] = KIND.tie + 1 + cover[s]; } // the paper that a bubble maker behind the wing covers: the tail and the fins on it (Tony, 2026-12-27: "The tail is covered when you put the bubbler back there."), and the wing's paper by its columns (proc/weigh.js). Its ties say so to the step, which only asks them whether they are no sticks
    return { n: n, nS: nS, wire: wire, brace: brace, nT: nT, nL: nL, nQ: nQ, sq: sq, su: su, side: out.n, sides: out.how, pos: pos, vel: vel, lnk: lnk, lne: lne, L64: L64, k64: k64, across: across, acrossM: acrossM, e64: e64, part: part, inc: inc, kg: kg, kt: kg / 2, mass: M, cg: [cx, cy, cz], hulls: props.length, props: props, propF: propF, propTwin: propTwin, propIn: propIn, keels: keels, propOf: propOf, propX: propX, wheels: wheels, pin: B.gear ? J.find(B.gear.pin) : -1, pins: pins, gearKind: gearKind, wheelR: B.gear ? B.gear.radius : 0, of: Int8Array.from(of), hullX: B.hulls ? B.hulls.map((x) => x - cx) : [], band: B.reach || 0, pairs: !!B.pairs, jointMass: mass, lump: lump, mshare: mshare, nose: { j: noseJ }, hung: new Uint8Array(FBF.weigh.ALL), cover: cover, pods: (B.pods || []).map((q) => ({ a: J.find(q.a), b: J.find(q.b), out: q.out, at: q.at || '', who: q.who || 0, spot: q.spot || '' })), from: all.map((l) => l[3]), flap: fl, flapOf: flapOf, flapWord: flapWord, start: B.start || 0, forms: NF, fmP: fmP, fmJ: fmJ, wingJ: wingJ, keyJ: keyJ, keyP: keyP, sizes: sizes, num: num, die: die }; // start (build 159): the start plane's half span (m) when the build names one (proc/grow.js's stage, proc/grown.js)
  }
  function outsides(Q, P3) { // each paper square's outside (Tony at build 111: "The squares cover the outside of any face they're pasted on."): the side where a line from the square's middle, square
    // to it, meets no other paper. A square open on both sides (a wing) or closed on both (a face inside) takes the side of the squares beside it in its surface (an edge's stick shared within 30
    // degrees), in rings from the squares the lines decide. The rest (a surface with no open side) face up when flat and away from the balance point when upright. n: each square's outside at rest
    // Build 205: a square meets only the paper of the forms that it shares, since the frame holds the parts of every form
    // Build 210: a square whose build says that its paper lies on top (top: proc/grow.js's tailplane) faces up. By the lines alone the pylon over the tailplane turned the whole surface's paper to its underside
    const nQ = Q.length, X = (i) => [P3(i, 0), P3(i, 1), P3(i, 2)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nn = (a) => mul(a, 1 / len(a)), O = new Float64Array(nQ * 3), how = { top: 0, line: 0, surface: 0, rest: 0 };
    const G = Q.map((s) => { const c = s.c.map(X), m = mul(c.reduce(add, [0, 0, 0]), 0.25); return { c: c, m: m, n: nn(cross(sub(c[2], c[0]), sub(c[3], c[1]))), r: Math.max(...c.map((p) => len(sub(p, m)))) }; });
    const tri = (o, d, a, b, c) => { const e1 = sub(b, a), e2 = sub(c, a), p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-15) return -1; const t0 = sub(o, a), u = dot(t0, p) / det; if (u < 0 || u > 1) return -1; const q = cross(t0, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) return -1; return dot(e2, q) / det; }; // Moller and Trumbore: the distance along d, or -1
    const meets = (s, d) => { const o = G[s].m; for (let t = 0; t < nQ; t++) { if (t === s || (Q[s].fm & Q[t].fm) === 0) continue; const w = sub(G[t].m, o), al = dot(w, d); if (al < -G[t].r || dot(w, w) - al * al > G[t].r * G[t].r) continue; const c = G[t].c; if (tri(o, d, c[0], c[1], c[2]) > 1e-3 || tri(o, d, c[0], c[2], c[3]) > 1e-3) return true; } return false; };
    const set = new Uint8Array(nQ), put = (s, v) => { O[s * 3] = v[0]; O[s * 3 + 1] = v[1]; O[s * 3 + 2] = v[2]; set[s] = 1; };
    for (let s = 0; s < nQ; s++) if (Q[s].top) { put(s, G[s].n[2] >= 0 ? G[s].n : mul(G[s].n, -1)); how.top++; }
    for (let s = 0; s < nQ; s++) { if (set[s]) continue; const up = meets(s, G[s].n), down = meets(s, mul(G[s].n, -1)); if (up !== down) { put(s, up ? mul(G[s].n, -1) : G[s].n); how.line++; } }
    const by = new Map(); Q.forEach((s, qi) => { for (const k of s.e) { if (k < 0) continue; if (!by.has(k)) by.set(k, []); by.get(k).push(qi); } });
    const nb = Q.map((s, qi) => { const out = []; for (const k of s.e) if (k >= 0) for (const t of by.get(k)) if (t !== qi && (s.fm & Q[t].fm) !== 0 && Math.abs(dot(G[qi].n, G[t].n)) >= Math.cos(Math.PI / 6) && out.indexOf(t) < 0) out.push(t); return out; });
    let ring = []; for (let s = 0; s < nQ; s++) if (set[s]) ring.push(s);
    while (ring.length) { const next = []; for (const s of ring) for (const t of nb[s]) if (!set[t]) { put(t, dot([O[s * 3], O[s * 3 + 1], O[s * 3 + 2]], G[t].n) >= 0 ? G[t].n : mul(G[t].n, -1)); how.surface++; next.push(t); } ring = next; }
    for (let s = 0; s < nQ; s++) if (!set[s]) { const n = G[s].n, k = Math.abs(n[2]) > 0.7 ? n[2] : dot(G[s].m, n); put(s, k >= 0 ? n : mul(n, -1)); how.rest++; }
    return { n: O, how: how };
  }
  function seam(k, e, c) { // build 182: a paper seam's dice (edge e & 1 of tie k, the band's numbering): the glue's scatter (share's), or a critical fail at critShare in one seam of 1 / crit (spec 5.2; particle/frame.wgsl's seamShare, the same hash).
    // Build 190 (Tony, 2026-12-16, 21:41: "When the spider repairs stuff it should get new dice"): c, its square's count of builds, joins the hash. A count of 0 (or none) rolls the dice of build 182
    // Build 262: the bits above the count's 12 hold the square's material, and a feather's seams hold more than paper's (proc/loot.js)
    let x = ((k * 2 + e + 0x9e3779b9) ^ Math.imul(c & 0xfff, 0x85ebca6b)) >>> 0; x = (x ^ (x >>> 16)) >>> 0; x = Math.imul(x, 0x7feb352d) >>> 0; x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x846ca68b) >>> 0; x = (x ^ (x >>> 16)) >>> 0;
    const g = PHYS.build.glue; return (1 + ((c >>> 16) & 255) / 128) * ((x & 0xFFFF) < Math.round(g.crit * 65536) ? g.critShare : 1 + g.scatter * (2 * ((x >>> 9) / 8388608) - 1));
  }
  function share(k, e, c) { // glued end e of stick k: its strength's seeded scatter, 1 + s (2 u - 1) with u from a hash of the end (spec 5.2; particle/frame.wgsl's glueShare, the same hash).
    // Build 190: c, the stick's count of builds, joins the hash, so each build rolls new dice. A count of 0 (or none) rolls the dice of build 121
    let x = ((k * 2 + e + 0x9e3779b9) ^ Math.imul(c || 0, 0x85ebca6b)) >>> 0; x = (x ^ (x >>> 16)) >>> 0; x = Math.imul(x, 0x7feb352d) >>> 0; x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x846ca68b) >>> 0; x = (x ^ (x >>> 16)) >>> 0;
    return 1 + PHYS.build.glue.scatter * (2 * ((x >>> 9) / 8388608) - 1);
  }
  // hot glue's loss (build 124, Tony's call 2A at build 121): the glue's own spring beside four relaxations, one a decade from lossAt (1 Hz to 1 kHz). Relaxation i is a spring up times
  // as stiff as the glue in line with a dashpot, its flow s_i relaxing toward the bend b at ds_i/dt = (b - s_i) / tau_i, tau_i = 1 / (2 pi f_i). All four take the same up, set so the
  // loss tangent at lossAt is the measured T: with x_i = lossAt / f_i, A = sum x_i / (1 + x_i^2) and B = sum x_i^2 / (1 + x_i^2), the loss tangent is up A / (1 + up B), so up = T / (A - T B).
  // The loss tangent then stays between T / 2 and T from 1 Hz to 1 kHz. In a step of hh relaxation i acts as a spring of up / (1 + hh / tau_i) toward s~_i, BDF2's guess at its flow
  const loss = (function () {
    const G = PHYS.build.glue, f = [1, 10, 100, 1000].map((d) => d * G.lossAt); let A = 0, B = 0;
    for (const fi of f) { const x = G.lossAt / fi; A += x / (1 + x * x); B += x * x / (1 + x * x); }
    const up = G.lossPeak / (A - G.lossPeak * B);
    return { up: up, arms: f.map((fi) => ({ up: up, tau: 1 / (2 * Math.PI * fi) })) };
  })();
  function glueF(hh) { let f = 1; for (const r of loss.arms) f += r.up / (1 + hh / r.tau); return f; } // the glue's stiffness in a step of hh over its own (the relaxed one), its loss joined in
  // a paper edge's grip (Tony's call A at build 128: the glue lets go of the stick or of the paper, whichever is weaker, and the same glue holds both): the glue's grip as a peel energy (J/m^2), the elastic
  // energy its layer holds when its stress reaches its strength, strength^2 t / (2 E): 30 J/m^2. So it follows the glue's feel strength. Before build 129: the paper's own splitting, 20 J/m^2
  const peel = PHYS.build.glue.strength * PHYS.build.glue.strength * PHYS.build.glue.t / (2 * PHYS.build.glue.E);
  function masses(St, mrk, m, vane) { // (vane, build 262: each square's count of builds with its material, proc/loot.js: a feather weighs less or more than paper. None: all paper) build 170 (spec 5.1; particle/frame.wgsl's masJ): each joint's mass from the parts that are there. A joint's own weights (a prop and the hamster's wheel, a gear's wheel),
    // then, in the joint's order of links, half of each stick that is built (no mark 64) and a quarter of the paper of each square that is there (not 255), through its two ties, or (build 221) half of the stick across a bare square. A joint with
    // nothing there keeps the mass that m holds: it is gone, or a take left it, and the pieces' search takes it out of the step (pieG). mrk: each stick's marks, then each square's (the step's).
    // With every part there it is the design's mass (jointMass, which make sums in the build's own order, so the design's numbers stay as they were)
    const n = St.n, nS = St.nS, inc = St.inc, sh = St.mshare, lp = St.lump, bare = FBF.energy.bare, guns = FBF.weigh.some(St), wet = FBF.weigh.wets(St); // St.hung: the guns on the plane's places as the newest step has them (proc/weigh.js)
    for (let j = 0; j < n; j++) { let s = lp[j]; for (let e = inc[j]; e < inc[j + 1]; e++) { const k = inc[e] >> 1; if (k < nS ? (mrk[k] & 64) === 0 : !bare(mrk[nS + ((k - nS) >> 1)])) s += (vane || wet) && k >= nS ? sh[k] * (1 + (vane ? (vane[(k - nS) >> 1] >> 24) / 128 : 0) + (wet ? FBF.weigh.damp(St, (k - nS) >> 1) : 0)) : sh[k]; else if (FBF.energy.lies(mrk[nS + ((k - nS) >> 1)], (k - nS) & 1)) s += St.acrossM[k - nS]; } if (guns) s += FBF.weigh.extra(St, j); if (s > 0) m[j] = s; }
    return m;
  }
  return { make: make, sizeOf: sizeOf, masses: masses, KIND: KIND, NONE: 0xFFFFFFFF, skinCorners: skinCorners, hullsOf: hullsOf, share: share, loss: loss, glueF: glueF, peel: peel, seam: seam }; // NONE: a square's edge with no stick (St.sq holds it for a strip's free edge)
})();
