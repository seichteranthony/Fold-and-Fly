// The flying copy's one new module: a plane that can stand in more than one shape (builderlab/moves/game). Tony, 2026-12-26: "The spider needs an elegant way to set and unset the diahedral ends of tfe wings in one go.
// The same shorten/extend would let her split the fuselage in half and extend it out working with the wing and tail centers." No file of the game changes: build.py puts this module and the changes of patch.py into a copy.
// Two numbers name a shape. s: 0 folded (one body), 1 open (two bodies). lean: 0 the wing ends flat and straight, 1 raised and swept, as the game has them.
// One frame holds both. The fuselage stays whole, and it is the left body of the plane with two engines. What stands right of it (its right wing, half its tail) is the outer right part of that plane, 288 mm farther out (union below). In the folded shape all
// that lies between stands folded in the bay beside the fuselage: the wing's ribs and the tail's lines 4 mm apart, and the second body as a flat plate that lies against the fuselage's side like a second skin (hug). Tony, 2026-12-27: "The spider has to
// build around the fuselage so that is all believable kinda.  It should have like a roll out effect from one end and snap like it's spring loaded to the extents, and winch shut real slow." So the bays open one after the other: the pack runs out from the
// fuselage and leaves each rib at its place (roll), the second body unfolds last, and it all stops at once. The way back is a winch that she turns.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.moves = (function () {
  'use strict';
  const D2R = Math.PI / 180, P0 = 48, D = 6 * P0, SD = 40, HALF = 24.5, PACK = 24; // mm: a bay, the way from one body to the other, how far a wing spar's lower joint hangs under its bay, where the fuselage's right side ends, and how wide the folded pack beside it is (up to the wing's first rib)
  const NEAR = 30; // mm: folded bays are one sheet to the air. A line that stands nearer than this to the one before it makes no panel of its own (sim.js's finding: narrow strips gave 40% too much lift)
  const round = (v) => Math.round(v * 100), key = (q) => round(q[0]) + ',' + round(q[1]) + ',' + round(q[2]), pair = (a, b) => { const x = key(a), y = key(b); return x < y ? x + '|' + y : y + '|' + x; };

  // ---- one design for both shapes (proc/grow.js's growBuild calls this before it sorts its parts) ----
  function union(sticks, skins, lumps, gear) { // each joint of the plane with one engine right of its fuselage becomes the joint that stands 288 mm farther out, and each part between two such joints the part that is there. What crosses from the fuselage to
    // them, or the right side wheel, belongs to the folded shape alone (bridge). fm: the forms that hold a part with one engine in the folded shape. fmo: as the design had them, for the open shape
    const at = new Map(sticks.map((s) => [pair(s._a, s._b), s])), far = (q) => (q[0] > HALF ? [q[0] + D, q[1], q[2]] : q), m = (q) => [q[0] / 1000, q[1] / 1000, q[2] / 1000], to = new Map(), add = [], hits = [], ids = (l) => l.slice().sort().join('&');
    for (const s of sticks) s.fmo = s.fm; for (const s of skins) s.fmo = s.fm;
    for (const s of sticks) { if (!(s.fm & 1)) continue; const a = far(s._a), b = far(s._b); if (a === s._a && b === s._b) continue; let t = at.get(pair(a, b));
      if (t) hits.push(t); else { t = Object.assign({}, s, { id: 'f' + s.id, a: m(a), b: m(b), _a: a, _b: b, mirror: null, fm: 1, fmo: 1, bridge: (a === s._a) !== (b === s._b), L: Math.hypot(s._b[0] - s._a[0], s._b[1] - s._a[1], s._b[2] - s._a[2]) / 1000 }); add.push(t); at.set(pair(a, b), t); }
      to.set(s.id, t); s.fm &= ~1; }
    for (const t of hits) t.fm |= 1; sticks.push(...add);
    const by = new Map(skins.map((k) => [ids(k.sticks), k])), more = [], had = []; // the paper goes with its sticks
    for (const k of skins) { if (!(k.fm & 1)) continue; const l = k.sticks.map((i) => (to.has(i) ? to.get(i).id : i)); if (l.every((v, i) => v === k.sticks[i])) continue; const t = by.get(ids(l)); if (t) had.push(t); else more.push(Object.assign({}, k, { id: 'f' + k.id, sticks: l, fm: 1, fmo: 1 })); k.fm &= ~1; }
    for (const t of had) t.fm |= 1; skins.push(...more);
    for (const l of [sticks, skins]) { let c = 0; for (const s of l) if (s.fm) l[c++] = s; l.length = c; }
    for (const l of lumps.slice()) { l.fmo = l.fm; if ((l.fm & 1) && l.at[0] > 0.0005) { const w = [l.at[0] + D / 1000, l.at[1], l.at[2]]; lumps.push(Object.assign({}, l, { at: w, fm: 1, fmo: 1 })); if (l.wheel) gear.wheels.push(w); l.fm &= ~1; } } // the right side wheel
  }

  // ---- the shapes ----
  const RIGHT = D + 42; // mm: from here on out a joint is of the outer right part. (The second body's cabin stands 8 to 18 mm outside of its hull. It goes into the pack too, so a part of it that still stands in a pull keeps its order)
  function folded(x) { // mm: where a joint of the open plane stands in the folded shape. The fuselage stays. The outer right part comes in by 288 mm. What lies between goes into the pack on one scale, so its order stays and no stick passes through a length of zero on the way out
    return x < HALF ? x : x > RIGHT ? x - D : PACK + (x - PACK) * PACK / (D + PACK); }
  const ss = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), SOFT = 22; // mm: over twice this way the pack lets go of a rib
  function hug(x, y, z) { // mm: how much nearer to the fuselage a joint of the second body's nose lies in the folded shape. The plate leans on the slanted side of the fuselage. Under the wing and at the tail it stands upright among the ribs
    if (x < D - PACK - 0.5 || x > D + PACK + 0.5) return 0; const H = FBF.grow.HULL, top = -39, u = Math.max(0, Math.min(1, (top - z) / H.BH)); return ss((y + 10) / 190) * (40 - 24 * u); }
  function roll(X, F, h, s) { // mm: a joint's place across the span on the way. X: its place in the open plane, F: in the folded one, h: its hug, s: how far the pack is out (0 to 1). It goes with the pack until the pack passes its place
    if (X < HALF) return X; const p = s * D; if (X > RIGHT) return X - D + p; const e = X - F + h * (1 - ss(2 * s)) - p; return X - (e >= SOFT ? e : e <= -SOFT ? 0 : (e + SOFT) * (e + SOFT) / (4 * SOFT)); }
  function outs(Q, P3, outsides) { // each square's outside (proc/frame.js's outsides), by the forms that the design gave it. A square of the folded shape alone takes the side that it has there
    if (!Q.some((s) => s.fmo !== undefined)) return outsides(Q, P3); const lone = (s) => s.fm === 1 && s.fmo === 1, o = outsides(Q.map((s) => Object.assign({}, s, { fm: lone(s) ? 0 : s.fmo })), P3), f = outsides(Q.map((s) => Object.assign({}, s, { fm: s.fm & 1 })), (i, c) => (c ? P3(i, c) : folded(P3(i, 0) * 1000) / 1000));
    Q.forEach((s, q) => { if (lone(s)) for (let c = 0; c < 3; c++) o.n[3 * q + c] = f.n[3 * q + c]; }); return o; }
  function attach(St, B) { // the shapes of the frame St that was made of the design B in its open shape, with the wing ends raised. St.shape: what is needed for any other shape. A design with one shape alone has none
    if (!(St.forms > 1) || !B.sticks.some((s) => s.fmo !== undefined)) return null;
    const n = St.n, nS = St.nS, open = Float64Array.from({ length: 3 * n }, (_, i) => St.pos[4 * Math.floor(i / 3) + (i % 3)]), cy = St.cg[1], cz = St.cg[2], across1 = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) { const x = open[3 * i] * 1000; across1[3 * i] = x; across1[3 * i + 1] = folded(x); across1[3 * i + 2] = hug(x, (open[3 * i + 1] + cy) * 1000, (open[3 * i + 2] + cz) * 1000); } // each joint's place across the span: open, folded, and its hug
    const M = { St: St, B: B, open: open, span: across1, s: 1, lean: 1, tips: tips(St, B, open, cy, cz), bridge: new Uint8Array(nS + St.nQ), fmP: [St.fmP.slice(), new Uint32Array(nS + St.nQ)], fmJ: [St.fmJ.slice(), new Uint32Array(n)], sgn: new Float64Array(St.nQ), P: new Float64Array(3 * n) };
    for (let k = 0; k < nS; k++) { const s = B.sticks[St.from[k]]; if (s.L !== undefined) { M.bridge[k] = 1; continue; } M.fmP[1][k] = s.fmo; for (const e of [0, 1]) M.fmJ[1][St.lnk[4 * k + e]] |= s.fmo; } // bridge: 1 for each part of the folded shape alone. It is in no form of the open one
    for (let q = 0; q < St.nQ; q++) { const k = B.skins[St.from[nS + 2 * q]]; if (k.fm === 1 && k.fmo === 1) M.bridge[nS + q] = 1; else M.fmP[1][nS + q] = k.fmo; }
    const side = St.side.slice(), N = [0, 0, 0], look = (alone) => { for (let q = 0; q < St.nQ; q++) { if ((M.bridge[nS + q] === 1) !== alone) continue; const n3 = [side[3 * q], side[3 * q + 1], side[3 * q + 2]]; cross4(St.pos, St.sq, q, N); M.sgn[q] = N[0] * n3[0] + N[1] * n3[1] + N[2] * n3[2] >= 0 ? 1 : -1; // sgn: which side of a square's own normal is its outside. It stays on the way from one shape to another, and so does the side of each stick on which the paper lies (su's fourth number)
      for (let e = 0; e < 4; e++) { const k = St.sq[8 * q + 4 + e]; if (k === 0xFFFFFFFF) continue; const w = across(St, q, e, k), a = St.e64[3 * k], b = St.e64[3 * k + 1], c = St.e64[3 * k + 2]; St.su[16 * q + 4 * e + 3] = (b * w[2] - c * w[1]) * n3[0] + (c * w[0] - a * w[2]) * n3[1] + (a * w[1] - b * w[0]) * n3[2] >= 0 ? 1 : -1; } } };
    look(false); St.shape = M; shape(M, 0, 1); look(true);
    const C = FBF.PHYS.build, a = C.stick.width; for (let q = 0; q < St.nQ; q++) if (M.bridge[nS + q]) for (const t of [2 * q, 2 * q + 1]) { const L = St.L64[nS + t]; St.across[t] = Math.fround(1 / (L / (C.wood * a * a) + C.glue.t / (C.glue.E * a * a)) / St.k64[nS + t]); St.acrossM[t] = 0.5 * C.stick.mass * L / C.stick.length; St.lne[4 * (nS + t)] = St.across[t]; }
    shape(M, 1, 1); return M;
  }
  function tips(St, B, open, cy, cz) { // the joints of the wing ends, each with its root's joint, its way out along the end (bays), and 1 for a spar's lower joint. An end's sticks keep their length at every lean: its bays are as long as the design has them
    const TI = FBF.grow.GROW.stages.find((q) => q.name === B.grown).tips, inc = Math.tan(FBF.grow.GROW.stages.find((q) => q.name === B.grown).inc * D2R), g = TI.rise * D2R, w = TI.sweep * D2R, h1 = 6, q3 = h1 - TI.bays, bay = P0 * Math.hypot(Math.cos(g), Math.cos(g) * Math.tan(w), Math.sin(g)), out = [], at = new Map();
    for (let i = 0; i < St.n; i++) at.set(round(open[3 * i] * 1000) + ',' + round((open[3 * i + 1] + cy) * 1000) + ',' + round((open[3 * i + 2] + cz) * 1000), i);
    const find = (q) => { for (const a of [0, -1, 1]) for (const b of [0, -1, 1]) for (const c of [0, -1, 1]) { const i = at.get((round(q[0]) + a) + ',' + (round(q[1]) + b) + ',' + (round(q[2]) + c)); if (i !== undefined) return i; } return -1; };
    const dir = way(TI, 1); for (const [e, sg] of [[-q3, -1], [h1 + q3, 1], [-h1 - q3, -1], [2 * h1 + q3, 1], [-2 * h1 - q3, -1]]) {
      const put = (u, j, mid) => { const root = [e * P0, -j * P0, -j * P0 * inc], q = [root[0] + sg * (u * bay * dir[0] + (mid ? SD * dir[3] : 0)), root[1] - u * bay * dir[1], root[2] + u * bay * dir[2] - (mid ? SD * dir[4] : 0)], i = find(q); if (i < 0) throw new Error('no joint of the wing end at ' + q.map((v) => v.toFixed(1)).join(', ')); out.push({ i: i, x: root[0], y: root[1] / 1000 - cy, z: root[2] / 1000 - cz, u: u, sg: sg, mid: mid ? 1 : 0 }); };
      for (let u = 1; u <= TI.bays; u++) { for (let j = 0; j <= 4; j++) put(u, j, false); put(u, 4.5, false); for (const j of [1, 3]) put(u - 0.5, j, true); } put(FBF.grow.GROW.flapGap / bay, 4.5, false); }
    return { list: out, bay: bay, TI: TI };
  }
  function way(TI, lean) { const g = TI.rise * D2R * lean, w = TI.sweep * D2R * lean, c = Math.cos(g), t = c * Math.tan(w), s = Math.sin(g), l = Math.hypot(c, t, s); return [c / l, t / l, s / l, s, c]; } // the way out along a wing end at a lean: along the span, back and up, a unit long; then the sine and the cosine of its rise, for its spar
  function places(M, s, lean, out) { // every joint's rest place (m) in the shape (s, lean)
    const a = M.span; out.set(M.open); for (let i = 0; i < out.length; i += 3) out[i] = roll(a[i], a[i + 1], a[i + 2], s) / 1000;
    const T = M.tips, d = way(T.TI, lean); for (const q of T.list) { const x = roll(q.x, folded(q.x), 0, s), o = 3 * q.i; out[o] = (x + q.sg * (q.u * T.bay * d[0] + q.mid * SD * d[3])) / 1000; out[o + 1] = q.y - q.u * T.bay * d[1] / 1000; out[o + 2] = q.z + (q.u * T.bay * d[2] - q.mid * SD * d[4]) / 1000; }
    return out;
  }
  // the frame's own numbers of a shape: each link's length and way, each square's ways of its paper, its outside, each flap's hinge. The sides on which the paper lies do not change on the way (sgn)
  const V = (P, j, o) => { o[0] = P[4 * j]; o[1] = P[4 * j + 1]; o[2] = P[4 * j + 2]; return o; }, A = [0, 0, 0], Bv = [0, 0, 0], C = [0, 0, 0], E = [0, 0, 0];
  function cross4(P, sq, q, o) { V(P, sq[8 * q], A); V(P, sq[8 * q + 1], Bv); V(P, sq[8 * q + 2], C); V(P, sq[8 * q + 3], E); const ux = C[0] - A[0], uy = C[1] - A[1], uz = C[2] - A[2], vx = E[0] - Bv[0], vy = E[1] - Bv[1], vz = E[2] - Bv[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); o[0] = x / l; o[1] = y / l; o[2] = z / l; return l; }
  function shape(M, s, lean) { stand(M, s, lean); if (M.on) for (const f of M.on) f(M.St, M); return M.St; } // the frame stands in the shape (s, lean) from now on, and all that keeps places of it hears so
  function stand(M, s, lean) { // its arrays, in place
    const St = M.St, P = places(M, s, lean, M.P), pos = St.pos, lnk = St.lnk, lf = M.lf || (M.lf = new Float32Array(lnk.buffer)), nS = St.nS; M.s = s; M.lean = lean;
    for (let i = 0; i < St.n; i++) for (let c = 0; c < 3; c++) pos[4 * i + c] = P[3 * i + c];
    for (let k = 0; k < St.nL; k++) { const i = 4 * lnk[4 * k], j = 4 * lnk[4 * k + 1], dx = pos[j] - pos[i], dy = pos[j + 1] - pos[i + 1], dz = pos[j + 2] - pos[i + 2], r = Math.sqrt(dx * dx + dy * dy + dz * dz); lf[4 * k + 2] = r; St.L64[k] = r; if (k < nS) { St.e64[3 * k] = dx / r; St.e64[3 * k + 1] = dy / r; St.e64[3 * k + 2] = dz / r; St.lne[4 * k] = dx / r; St.lne[4 * k + 1] = dy / r; St.lne[4 * k + 2] = dz / r; } }
    const N = [0, 0, 0]; for (let q = 0; q < St.nQ; q++) { cross4(pos, St.sq, q, N); const g = M.sgn[q]; for (let c = 0; c < 3; c++) St.side[3 * q + c] = g * N[c];
      for (let e = 0; e < 4; e++) { const k = St.sq[8 * q + 4 + e]; if (k === 0xFFFFFFFF) continue; const w = across(St, q, e, k); for (let c = 0; c < 3; c++) St.su[16 * q + 4 * e + c] = w[c]; } }
    hinges(St); St.propX = St.props.map((fr) => (fr.length ? fr.reduce((a, j) => a + pos[4 * j], 0) / fr.length : 0));
    for (const c of ['_zones', '_lift', '_outer', '_needs', '_cabJ', 'places']) St[c] = null; return St;
  }
  const W = [0, 0, 0];
  function across(St, q, e, k) { // the way in which the paper of square q leaves its glue on its edge e (proc/frame.js's su)
    const P = St.pos, c0 = 4 * St.sq[8 * q + e], c1 = 4 * St.sq[8 * q + ((e + 1) & 3)], c2 = 4 * St.sq[8 * q + ((e + 2) & 3)], c3 = 4 * St.sq[8 * q + ((e + 3) & 3)]; let d = 0; for (let c = 0; c < 3; c++) { W[c] = 0.5 * (P[c3 + c] - P[c0 + c] + P[c2 + c] - P[c1 + c]); d += W[c] * St.e64[3 * k + c]; } for (let c = 0; c < 3; c++) W[c] -= d * St.e64[3 * k + c]; const l = Math.hypot(W[0], W[1], W[2]); W[0] /= l; W[1] /= l; W[2] /= l; return W; }
  function hinges(St) { // each flap's hinge (proc/frame.js's fl.axis): square to its strip's own side and to its spar
    const fl = St.flap, P = St.pos; for (let f = 0; f < fl.n; f++) { fl.axis[f][0] = 0; fl.axis[f][1] = 0; fl.axis[f][2] = 0; } const sub = (a, b) => [P[4 * a] - P[4 * b], P[4 * a + 1] - P[4 * b + 1], P[4 * a + 2] - P[4 * b + 2]], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], U = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
    for (let q = 0; q < St.nQ; q++) { if (St.sq[8 * q + 7] !== 0xFFFFFFFF) continue; const c = [0, 1, 2, 3].map((e) => St.sq[8 * q + e]), f0 = St.flapOf[St.sq[8 * q + 4]], f2 = St.flapOf[St.sq[8 * q + 6]]; let nr = U(X(sub(c[2], c[1]), sub(c[0], c[1]))); if ((fl.g[f0] === 3 ? nr[0] : nr[2]) < 0) nr = nr.map((v) => -v);
      for (const [f, root, tip] of [[f0, c[1], c[0]], [f2, c[2], c[3]]]) { const a = U(X(nr, U(sub(tip, root)))); for (let i = 0; i < 3; i++) fl.axis[f][i] += a[i]; } }
    for (let f = 0; f < fl.n; f++) { const u = U(fl.axis[f]); for (let i = 0; i < 3; i++) fl.axis[f][i] = u[i]; }
  }
  // ---- the air of a shape ----
  // The game's lattice (proc/lattice.js) has one panel for each lifting square of the whole design. Here a lattice is made for a shape and for the squares that count in it. While bays are folded the air sees one sheet over them (outline).
  function base(M) { // what every lattice of this plane shares: the sticks' drag numbers, the covering squares, and which wing end a square is of (its place plus 1)
    if (M.base) return M.base; const St = M.St, B = M.B, LT = FBF.lattice, by = new Map(B.sticks.map((s) => [s.id, s])), tip = new Uint8Array(St.nQ), cover = new Uint8Array(St.nQ), tj = new Uint8Array(St.n), part = []; let e = 0, last = null;
    for (const q of M.tips.list) { const k = q.x * 2 + (q.sg > 0 ? 1 : 0); if (k !== last) { e++; last = k; } tj[q.i] = e; }
    for (let q = 0; q < St.nQ; q++) { const k = B.skins[St.from[St.nS + 2 * q]]; part.push(k.part); cover[q] = k.sticks.every((i) => by.get(i).truss || by.get(i).hull) ? 1 : 0; for (let c = 0; c < 4; c++) if (tj[St.sq[8 * q + c]]) tip[q] = tj[St.sq[8 * q + c]]; }
    return (M.base = { sticks: LT.sticksOf(B, St.cg), tip: tip, cover: cover, part: part });
  }
  function lattice(M, defs) { // proc/lattice.js's make for the frame as it stands (St.pos) and the panels defs: { q: the square whose paper counts, c: the four joints that it spans }. Each wing end stays a surface of its own at every lean
    const St = M.St, V3 = FBF.vec, LT = FBF.lattice, X = base(M), n = St.n, P = St.pos, at = (j) => [P[4 * j], P[4 * j + 1], P[4 * j + 2]], cell = (q, c, k) => { const Q = c.map(at), d = V3.cross(V3.sub(Q[2], Q[0]), V3.sub(Q[3], Q[1])), area = 0.5 * V3.len(d); let u = V3.norm(d); if (Math.abs(u[2]) >= 0.7 ? u[2] < 0 : u[0] < 0) u = V3.mul(u, -1); return { id: 'q' + q, k: k, q: q, Q: Q, n: u, cen: V3.mul(Q.reduce((a, b) => V3.add(a, b), [0, 0, 0]), 0.25), area: area, ids: c.map((j, e) => { const i = c[(e + 1) & 3]; return i < j ? i * n + j : j * n + i; }), cover: false }; };
    const cells = defs.map((d, k) => cell(d.q, d.c, k)), by = new Map(); for (const c of cells) { const g = X.tip[c.q]; if (!by.has(g)) by.set(g, []); by.get(g).push(c); }
    const surfs = [].concat(...[...by.keys()].sort((a, b) => a - b).map((g) => LT.mergeCells(by.get(g)))), T = LT.mesh(surfs), runs = [];
    for (const p of T.panels) { const r = runs[runs.length - 1], z = St.keyP[St.nS + p.cell.q]; if (r && r.surf === p.surf && r.strip === p.strip) { r.key = Math.min(r.key, z); r.p.push(p); } else runs.push({ surf: p.surf, strip: p.strip, key: z, p: [p] }); }
    runs.sort((a, b) => a.key - b.key); T.panels = [].concat(...runs.map((r) => r.p));
    const sticks = X.sticks.map((s) => Object.assign({}, s, { mid: [0, 0, 0], L: 0 })); for (let k = 0; k < St.nS; k++) { const s = sticks[St.from[k]], a = at(St.lnk[4 * k]), b = at(St.lnk[4 * k + 1]); s.mid = V3.mul(V3.add(a, b), 0.5); s.d = [St.e64[3 * k], St.e64[3 * k + 1], St.e64[3 * k + 2]]; s.L = M.bridge[k] && M.s > 0 ? 0 : St.L64[k]; } // (what crosses between the two halves is not there while they stand apart)
    const m = LT.model(surfs, T.panels, {}, sticks, T.spans), cov = []; for (let q = 0; q < St.nQ; q++) if (X.cover[q]) cov.push(cell(q, [0, 1, 2, 3].map((e) => St.sq[8 * q + e]), -1));
    m.cover = cov.map((c) => ({ c: c.cen, n: c.n, area: c.area, chord: Math.sqrt(c.area), id: c.id, k: -1 }));
    const N = m.N, host = new Int32Array(4 * N), sq = new Int32Array(N), w = new Float64Array(12 * N), side = new Float64Array(N);
    m.panels.forEach((p, k) => { const c = p.cell; sq[k] = c.q; for (let e = 0; e < 4; e++) host[4 * k + e] = defs[c.k].c[e]; [p.C, p.M, p.Pc].forEach((u, i) => { const f = LT.weights(c.Q, u); for (let e = 0; e < 4; e++) w[12 * k + 4 * i + e] = f[e]; }); side[k] = V3.dot(V3.cross(V3.sub(c.Q[2], c.Q[0]), V3.sub(c.Q[3], c.Q[1])), p.n) < 0 ? -1 : 1; });
    return { model: m, surfs: surfs, cells: cells, N: N, host: host, sq: sq, w: w, side: side, coverSq: cov.map((c) => c.q), np: null };
  }
  const own = (St, q) => ({ q: q, c: [St.sq[8 * q], St.sq[8 * q + 1], St.sq[8 * q + 2], St.sq[8 * q + 3]] });
  function squares(M, has) { const St = M.St, X = base(M), o = []; for (let q = 0; q < St.nQ; q++) if (!X.cover[q] && has(St.nS + q)) o.push(own(St, q)); return o; } // the lifting squares for which has says yes, each a panel of its own
  function outline(M, has) { // the panels that the air sees of the squares for which has says yes, in the shape in which the frame stands: a line across the span that stands nearer than NEAR to the last one makes no panel of its own. A bay of several folded columns takes the paper of the middle one
    const St = M.St, X = base(M), O = M.open, P = St.pos, out = [], G = { wing: new Map(), tail: new Map(), fin: new Map() };
    for (const d of squares(M, has)) { if (X.tip[d.q]) { out.push(d); continue; } const part = X.part[d.q], xs = d.c.map((j) => O[3 * j]), l = Math.min(...xs), k = Math.round(l * 1e4), g = G[part]; if (!g.has(k)) g.set(k, []); g.get(k).push(Object.assign(d, { l: l, y: d.c.reduce((a, j) => a + O[3 * j + 1], 0) })); }
    for (const part of ['wing', 'tail']) { const cols = [...G[part].values()].sort((a, b) => a[0].l - b[0].l); if (!cols.length) continue; for (const c of cols) c.sort((a, b) => b.y - a.y);
      const side = (d, right) => { const j = d.c.filter((i) => (O[3 * i] > d.l + 1e-3) === right).sort((a, b) => O[3 * b + 1] - O[3 * a + 1]); return j; }, x = cols.map((c) => P[4 * side(c[0], false)[0]]).concat([P[4 * side(cols[cols.length - 1][0], true)[0]]]), at = [0], far = NEAR / 1000 - 1e-9;
      for (let i = 1; i < x.length; i++) if (i + 1 < x.length) { if (x[i] - x[at[at.length - 1]] >= far) at.push(i); } else { while (at.length > 1 && x[i] - x[at[at.length - 1]] < far) at.pop(); at.push(i); }
      for (let i = 0; i + 1 < at.length; i++) { const a = at[i], b = at[i + 1], mid = cols[(a + b - 1) >> 1]; for (let r = 0; r < mid.length; r++) { const L = side(cols[a][r], false), R = side(cols[b - 1][r], true); out.push({ q: mid[r].q, c: [L[0], R[0], R[1], L[1]] }); } } }
    let last = -1e9; for (const f of [...G.fin.values()].sort((a, b) => P[4 * a[0].c[0]] - P[4 * b[0].c[0]])) { const x = P[4 * f[0].c[0]]; if (x - last < NEAR / 1000) continue; last = x; out.push(...f); }
    return out;
  }
  function airOf(M, s, lean, how) { // the air's tables (proc/air.js) for the shape (s, lean). how: 'all' the squares of every form of that shape, or a test of a part (one form), with the outline when folded bays are in it. The frame stands where it stood afterwards
    const St = M.St, s0 = M.s, l0 = M.lean; stand(M, s, lean); const f = M.fmP[s > 0 ? 1 : 0], defs = how.all ? squares(M, (p) => (s > 0 ? f[p] !== 0 : (f[p] & 1) !== 0)) : how.fold ? outline(M, how.has) : squares(M, how.has), L = lattice(M, defs); if (how.all && s > 0) L.model.block = true; const A = FBF.air.make(M.B, St, L); A.s = s; A.lean = lean; stand(M, s0, l0); return A;
  }

  // ---- the air's tables as the GPU holds them ----
  // The engine's tables have one row for each lifting square of the union, in one fixed order (grid). A shape's own tables fill the rows of its panels. A square with no panel in a shape has none of its paper in the air there.
  function grid(M, open, shut) { // the order: strips whole, by the sizes of the plane
    const St = M.St, runs = [], take = (A, ok) => { const m = A.L.model.panels; let r = null; for (let k = 0; k < A.N; k++) { const q = A.L.sq[k]; if (!r || r.g !== m[k].gs) { r = { g: m[k].gs, q: [], key: 255 }; if (ok(q)) runs.push(r); } r.q.push(q); r.key = Math.min(r.key, St.keyP[St.nS + q]); } };
    take(open, () => true); take(shut, (q) => M.bridge[St.nS + q] === 1); runs.sort((a, b) => a.key - b.key); const at = new Int32Array(St.nQ).fill(-1), PV = FBF.air.PV + FBF.air.PH; let N = 0; for (const r of runs) for (const q of r.q) at[q] = N++;
    const np = St.sizes.map((z, c) => runs.reduce((a, r) => a + (r.key <= c ? r.q.length : 0), 0)), ne = 4 * N + 2 * St.nS + 4 * St.nQ, nT = open.ast.length / 4 - open.off.T, J = PV * N, E = J + St.n, C = E + ne, T = C + 2 * St.nQ;
    M.grid = { N: N, at: at, np: np, off: { P: 0, H: FBF.air.PV * N, J: J, E: E, C: C, T: T }, words: 4 * (T + nT), nP: open.nP, idle: null };
    const idle = new Uint32Array(4 * PV * N); for (const A of [shut, open]) { const u = new Uint32Array(rows(M, A).ast.buffer); for (const q of A.L.sq) for (const [a, w] of [[0, 4 * FBF.air.PV], [4 * FBF.air.PV * N, 4 * FBF.air.PH]]) { const o = a + w * at[q]; for (let i = 0; i < w; i++) idle[o + i] = u[o + i]; } } for (let g = 0; g < N; g++) idle[4 * FBF.air.PV * g + 27] = 0; M.grid.idle = idle; return M.grid; // idle: the row of a square that has no panel in a shape. It names its own joints and has no paper (word 27, its fill), so the GPU finds no force on it, and no number without a value
  }
  function rows(M, A) { // the tables of the air A in the grid's order: ast whole, and each panel's own row of the matrix (mx), with its place (g)
    const G = M.grid, St = M.St, N = G.N, n = A.N, PV = FBF.air.PV, PH = FBF.air.PH, a = A.ast, ua = new Uint32Array(a.buffer, a.byteOffset, a.length), f = new Float32Array(G.words), u = new Uint32Array(f.buffer), g = Int32Array.from(A.L.sq, (q) => G.at[q]);
    for (let k = 0; k < n; k++) { const o = 4 * PV * k, w = 4 * PV * g[k]; for (let i = 0; i < 4 * PV; i++) u[w + i] = ua[o + i]; const s = ua[o + 37]; if (g[k] - g[s] !== k - s) throw new Error('the air: a strip that does not lie in a row'); u[w + 37] = g[s]; const h = 4 * (A.off.H + PH * k), z = 4 * (G.off.H + PH * g[k]); for (let i = 0; i < 4 * PH; i++) u[z + i] = ua[h + i]; }
    if (G.idle) { const on = new Uint8Array(N); for (const k of g) on[k] = 1; for (let k = 0; k < N; k++) if (!on[k]) for (const [o, w] of [[4 * PV * k, 4 * PV], [4 * (G.off.H + PH * k), 4 * PH]]) for (let i = 0; i < w; i++) u[o + i] = G.idle[o + i]; }
    let e = G.off.E; for (let j = 0; j < St.n; j++) { const o = 4 * (A.off.J + j), w = 4 * (G.off.J + j), c = ua[o + 1] + ua[o + 2] + ua[o + 3]; u[w] = e; u[w + 1] = ua[o + 1]; u[w + 2] = ua[o + 2]; u[w + 3] = ua[o + 3]; for (let i = 0; i < c; i++) { const p = 4 * (ua[o] + i), t = 4 * e++; for (let b = 0; b < 4; b++) u[t + b] = ua[p + b]; if (i < ua[o + 1]) u[t] = g[ua[p]]; } }
    if (e > G.off.C) throw new Error('the air: the joints\' lists are too long'); for (let i = 0; i < 8 * A.nC; i++) u[4 * G.off.C + i] = ua[4 * A.off.C + i];
    for (let i = 4 * A.off.T; i < a.length; i++) u[4 * G.off.T + i - 4 * A.off.T] = ua[i]; for (let t = 0; t < A.nP; t++) u[4 * (G.off.T + t) + 1] += G.off.T - A.off.T;
    const mx = new Float32Array(4 * N * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const o = 4 * (i * n + j), w = 4 * (i * N + g[j]); for (let c = 0; c < 4; c++) mx[w + c] = A.mx[o + c]; }
    return { ast: f, mx: mx, g: g };
  }
  function solved(M, A, rec) { // proc/air.js's solved in the grid's order: each panel's place in the solved form, and the form, for the plane of a record
    const N = M.grid.N, n = A.N, r = FBF.air.solved(A, M.St, rec), agr = new Uint32Array(N).fill(FBF.air.NONE), S = new Float32Array(N * N), g = A.L.sq; for (let i = 0; i < n; i++) { const a = M.grid.at[g[i]]; agr[a] = r.agr[i]; for (let j = 0; j < n; j++) S[a * N + M.grid.at[g[j]]] = r.S[i * n + j]; } return { agr: agr, S: S };
  }
  // ---- the moves in a flight ----
  // The page keeps the shape (proc/main.js calls these). In a pull each step gets its own shape: the step's rest places, each link's length and way and the paper's ways go to the GPU ahead of that step (particle/engine.js's jobs), and the way that each joint goes in that step (slide), which the step's first guess takes along
  // (frame.wgsl's startD). So the glue sees a plane that opens at an even pace, and no jump. The air's tables change at some places of the way (keys).
  const T = FBF.TIME, FPS = T.rate, SLOTS = T.kmax + 2, LEANS = [0, 0.25, 0.5, 0.75, 1], KEYS = 10, CRANK = { drum: 8, lean: 3, run: 2, haul: 0.7, snap: 0.5, push: 0.3, brake: 0.08, walk: 0.35, arm: 40, y: -144 }, HAUL = D / (2 * Math.PI * CRANK.drum); // KEYS: how many tables of the air a pull goes through. The crank: its drum's radius (mm), its turns for the wing ends, how fast she turns it for them and how fast with a whole body on the line (turns a second), the time in which the spring opens the pack (s) and the shares of it in which the spring speeds it up and the stops take its speed, the time to get to the crank (s), its arm's length and its place along the wing's middle rib (mm). HAUL: the turns that wind the two bodies together. Claude's numbers
  const PULL = { lean: Math.round(CRANK.lean / CRANK.run * FPS), split: Math.round(CRANK.snap * FPS), join: Math.round(HAUL / CRANK.haul * FPS) }; // steps
  const PAPER = 8, ROOM = 4; // squares; m over the ground that a split and a join need. Claude's numbers
  const smooth = (u) => u * u * u * (10 + u * (6 * u - 15)); // from 0 to 1, with no jump in its speed or in its push
  const ramp = (u, a, b) => { const v = 1 / (1 - 0.5 * a - 0.5 * b); return u < a ? v * u * u / (2 * a) : u > 1 - b ? 1 - v * (1 - u) * (1 - u) / (2 * b) : v * (u - 0.5 * a); }; // from 0 to 1 at one speed, which it takes up in the share a of the time and loses in the share b. The spring pushes hardest at its start, so the pack is soon at its full speed, and the stops take that at once. The winch turns at one speed
  const WALK = Math.round(CRANK.walk * FPS), law = (r, i) => { const u = Math.max(0, Math.min(1, i / r.n)); return r.kind === 'split' ? ramp(u, CRANK.push, CRANK.brake) : r.kind === 'join' ? ramp(u, 0.06, 0.06) : smooth(u); }; // how much of the way is done i steps into the pull
  let R = null; // the plane that flies
  const bits = (o) => { R.St.fmP.set(R.M.fmP[o]); R.St.fmJ.set(R.M.fmJ[o]); }, two = () => (R.M.s > 0 ? 1 : 0);
  function inShape(s, lean, open, f) { const s0 = R.M.s, l0 = R.M.lean, P = R.St.fmP.slice(), J = R.St.fmJ.slice(); stand(R.M, s, lean); bits(open); const v = f(); stand(R.M, s0, l0); R.St.fmP.set(P); R.St.fmJ.set(J); return v; } // f with the frame in another shape for a moment
  function first(G, B) { // proc/main.js's plant: the air of the frame that it made (it stands open there). And here the tables of the other shapes
    const St = G.St, M = St.shape; R = null; if (!M) return FBF.air.make(B, St);
    R = { G: G, St: St, M: M, B: B, open: LEANS.map((l) => airOf(M, 1, l, { all: 1 })), shut: LEANS.map((l) => airOf(M, 0, l, { all: 1 })), way: [null, null], tr: [[null, null], [null, null]], rk: [null, null], run: null, want: { lean: 1, two: 0 }, hold: false, gave: false, zero: -1, post: null, due: null, cur: null, cell: null, said: '', tool: null, last: null, clicks: 0, locks: 0 };
    R.tool = socket(M);
    const top = LEANS.length - 1, A = R.open[top]; grid(M, A, R.shut[top]); R.way[1] = keysOf(1); R.air = Object.assign({}, A, rows(M, A), { N: M.grid.N, off: M.grid.off, mx: new Float32Array(4 * M.grid.N * M.grid.N), inv: new Float32Array(M.grid.N * M.grid.N), L: { np: M.grid.np } }); // air: as the engine takes it: the sizes, and one row for each lifting square of the union
    R.rk[1] = FBF.grown.ranks(St, FBF.grown.start(St)); return A;
  }
  function placeAt(k, lean) { return airOf(R.M, k / (KEYS - 1), lean, { fold: 1, has: (p) => ((R.M.fmP[1][p] >> 1) & 1) === 1 }); } // the plane with two engines at place k of the way
  function keysOf(lean) { return Array.from({ length: KEYS }, (_, k) => placeAt(k, lean)); }
  const airAt = (s, lean) => (s ? R.open : R.shut)[lean ? LEANS.length - 1 : 0];
  function trimAt(s, lean) { const A = airAt(s, lean), Tr = R.tr[s][lean] || (R.tr[s][lean] = FBF.trim.make(R.St, A)); Tr.aref = R.aref; A._design = R.aref; return Tr; }
  function fold(G) { // plant again: the design's own numbers are made. From here on the page's plane is the folded one, as home makes it
    if (!R) return; R.aref = FBF.trim.ref(G.Tr); R.tr[1][1] = G.Tr; stand(R.M, 0, 1); bits(0); R.m0 = FBF.grown.mask(R.St, FBF.grown.whole(R.St, 0), null); refresh(); }
  function cruise(Air, St, f) { return R && R.St === St && f === 0 ? inShape(0, 1, 0, () => FBF.air.cruise(airAt(0, 1), St, f)) : R && R.St === St ? inShape(1, 1, 1, () => FBF.air.cruise(airAt(1, 1), St, f)) : FBF.air.cruise(Air, St, f); } // proc/motor.js's margs: the level flight of form f, each in its own shape
  const gpu = (G) => (R ? R.air : G.Air), solve0 = (Air, St, img) => (R ? solved(R.M, Air, img) : FBF.air.solved(Air, St, img));
  function refresh() { // all that the page made from the plane's rest places, for the shape in which it stands now
    const G = R.G, St = R.St, s = two(), l = R.M.lean > 0.5 ? 1 : 0, Tr = trimAt(s, l); G.Air = airAt(s, l); if (G.Tr !== Tr) { FBF.trim.reset(Tr, G.K[0] ? FBF.keeper.acts(G.K) : null, G.Tr.a, G.Tr.pull); Tr.n = G.Tr.n; G.Tr = Tr; FBF.trim.ask(Tr); }
    const m = FBF.slowmo.make(St), t = FBF.touch.make(St, G.Sx), c = FBF.crew.make(St); G.Sm.xs = m.xs; G.Sm.mid = m.mid; G.T.m = t.m; G.T.aft = t.aft; G.T.xs = t.xs; G.Crew.over = c.over; G.Crew.edge = c.edge; G.Crew.cage = c.cage; G.Crew.board.seats = c.board.seats; G.Crew.board.cabs = c.board.cabs; G.Crew.board.ver = -1; FBF.nav.plane(St, G.Sx, G.Wn); FBF.stands.middle(G.Sx); G.Sx.ver++; hers();
  }
  function hers() { // the spider's own tables of the plane's order (proc/spider.js's make)
    const S = R.G.Sp, rk = R.rk[two()] || (R.G.Gr && R.G.Gr.rk); if (!S || S.St !== R.St || !rk) return; if (!R.rk[0] && !two()) R.rk[0] = rk; S.rk = rk; S.alts = []; for (let p = 0; p < rk.alt.length; p++) if (rk.alt[p]) S.alts.push(p); S.alts.sort((a, b) => rk.away[b] - rk.away[a] || a - b); S.dB = Array.from({ length: (rk.last || 0) + 3 }, () => []);
    S.open = new Uint8Array(rk.sets || 1); S.clsForm = S.riseForm = S.farVer = S.farForm = S.tipsForm = S.grpVer = S.ver = S.swap = -1; S.tips = null; S.ned = FBF.grown.needs(R.St, S.form); S.ow = 0; S.pay = false; S.pop = 0; S.off = false;
  }
  // -- the GPU's side
  function wire(G) { // a new engine (proc/main.js's build): where the shapes of the next steps wait for it
    if (!R) return; const E = G.E, St = R.St, n = St.n, z = { rst: 32 * n, lnk: 16 * St.nL, lne: 48 * St.nL, sqr: E.sq0.byteLength }; let o = 0; const at = {}; for (const k in z) { at[k] = o; o += z[k]; } const b = new ArrayBuffer(o);
    R.cell = { E: E, z: z, at: at, size: o, b: b, rst: new Float32Array(b, at.rst, 8 * n), lnk: new Uint32Array(b, at.lnk, 4 * St.nL), lne: new Float32Array(b, at.lne, 12 * St.nL), squ: new Uint32Array(b, at.sqr, z.sqr / 4), sqf: new Float32Array(b, at.sqr, z.sqr / 4), rows: 4 * FBF.engine.sqrAt(St).rows, up: E.dev.createBuffer({ size: o * SLOTS, usage: GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST }), n: 0, sent: [null, null], slide: new Float64Array(3 * n), was: new Float64Array(3 * n) };
    R.cell.lne.set(E.ln0); R.cell.squ.set(E.sq0); for (let k = 0; k < St.nL; k++) { const o = 12 * k; if (k < St.nS) R.cell.lne[o + 11] = 4; else R.cell.lne[o + 4] = 0; } // a link holds nothing until glue0 says what it holds. It does so ahead of each solve, but not for the parts that only a larger size of the plane has. With their first numbers those counted as whole in the solve's coarse correction, and a stick of the next cabin, whose joint waits 25 m away, pushed on the tip of the second nose with up to 3 N
    E.jobs = []; E.jobbed = () => { E.jobs.length = 0; R.cell.n = 0; }; R.cur = null;
  }
  function pack(slide) { // the frame's arrays as the GPU's buffers hold them. A stick's glue in a slot (lne's other rows) is the step's own, and glue0 writes it ahead of each solve
    const C = R.cell, St = R.St, n = St.n, a = C.rst, l = C.lne, f = C.sqf; a.set(St.pos); if (slide) for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) a[4 * (n + i) + c] = slide[3 * i + c]; else a.fill(0, 4 * n); C.lnk.set(St.lnk);
    for (let k = 0; k < St.nL; k++) for (let c = 0; c < 3; c++) l[12 * k + c] = St.lne[4 * k + c]; for (let q = 0; q < St.nQ; q++) for (let e = 0; e < 4; e++) for (let c = 0; c < 3; c++) f[24 * q + 8 + 4 * e + c] = St.su[16 * q + 4 * e + c];
    for (let i = 0; i < St.flap.n; i++) for (let c = 0; c < 3; c++) f[C.rows + 4 * i + c] = St.flap.axis[i][c]; return C;
  }
  function send(s, slide) { const C = pack(slide), E = C.E, at = C.n++ * C.size; if (C.n > SLOTS) throw new Error('the moves: more shapes than one submit holds'); E.dev.queue.writeBuffer(C.up, at, C.b); C.sent[s & 1] = { s: s, at: at, way: slide ? C.rst.slice(4 * R.St.n) : null }; for (const k in C.z) E.jobs.push({ s: s, from: C.up, at: at + C.at[k], to: E.buf[k], off: 0, size: C.z[k] }); } // the frame's shape goes to the GPU just before step s
  function alone(s) { const r = R && R.run; return !!r && r.kind === 'split' && r.ph === 'pull' && s > r.t0; } // from build 287 on two steps of the free flight can go as one slot of twice the time (proc/keeper.js's join). In the snap each step goes alone, since the pack is fast there
  function both(s) { // the steps s - 1 and s go as one slot: the shape of step s holds, and each joint takes the ways of both steps along
    const C = R && R.cell; if (!C) return; const a = C.sent[(s - 1) & 1], b = C.sent[s & 1]; if (!a || a.s !== s - 1 || !b || b.s !== s) return; const J = C.E.jobs; let c = 0; for (const j of J) if (!(j.s === s - 1 && j.from === C.up)) J[c++] = j; J.length = c;
    if (a.way) { const w = b.way || new Float32Array(a.way.length); for (let i = 0; i < w.length; i++) w[i] += a.way[i]; b.way = w; C.E.dev.queue.writeBuffer(C.up, b.at + C.at.rst + 16 * R.St.n, w); } }
  function table(A) { // the air A as the GPU's buffers hold it, in a buffer of its own: its tables, and behind them its solved form (form)
    const E = R.cell.E; if (A.gpu && A.gpu.E === E) return A.gpu; const N = R.M.grid.N, t = rows(R.M, A), n = A.N, a = t.ast.byteLength, r = 16 * N, S = a + n * r, V = 4 * N * N, buf = E.dev.createBuffer({ size: S + V + E.agrBytes, usage: GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST }), q = E.dev.queue, copy = [{ at: 0, to: 'ast', off: 0, size: a }];
    q.writeBuffer(buf, 0, t.ast); const mx = new Float32Array(4 * N * n), order = Array.from(t.g, (g, i) => [g, i]).sort((x, y) => x[0] - y[0]); order.forEach((o, i) => mx.set(t.mx.subarray(o[1] * 4 * N, (o[1] + 1) * 4 * N), i * 4 * N)); q.writeBuffer(buf, a, mx);
    for (let i = 0; i < n;) { let j = i; while (j < n && order[j][0] === order[i][0] + j - i) j++; copy.push({ at: a + i * r, to: 'amx', off: order[i][0] * r, size: (j - i) * r }); i = j; }
    return (A.gpu = { E: E, buf: buf, copy: copy, form: [{ at: S, to: 'asv', off: 0, size: V }, { at: S + V, to: 'agr', off: 0, size: E.agrBytes }] });
  }
  function form(A, rec) { const g = table(A), r = solved(R.M, A, rec), q = R.cell.E.dev.queue, agr = new Uint32Array(R.cell.E.agrBytes / 4); agr.set(r.agr); q.writeBuffer(g.buf, g.form[0].at, r.S); q.writeBuffer(g.buf, g.form[1].at, agr); } // the air's solved form for the plane of a record
  function airs(s, A, whole) { const g = table(A), E = R.cell.E; for (const c of whole ? g.copy.concat(g.form) : g.copy) E.jobs.push({ s: s, from: g.buf, at: c.at, to: E.buf[c.to], off: c.off, size: c.size }); R.cur = A; } // the air is A from step s on
  function now() { const C = pack(null), q = C.E.dev.queue; for (const k in C.z) q.writeBuffer(C.E.buf[k], 0, C.b, C.at[k], C.z[k]); C.E.jobs.length = 0; C.n = 0; const A = airAt(two(), R.M.lean > 0.5 ? 1 : 0), g = table(A), e = C.E.dev.createCommandEncoder(); for (const c of g.copy) e.copyBufferToBuffer(g.buf, c.at, C.E.buf[c.to], c.off, c.size); q.submit([e.finish()]); R.cur = A; } // the shape in which the frame stands, at once: no step waits
  // -- a flight's start, home, and a snapshot's way back
  const code = () => (R ? two() + 2 * (R.M.lean > 0.5 ? 1 : 0) : 0), busy = () => !!R && (R.run !== null || R.post !== null || R.zero >= 0);
  function load(c) { if (!R || !R.cell) return; R.run = null; R.post = null; R.due = null; R.zero = -1; R.hold = false; R.want.two = c & 1; R.want.lean = c >> 1; stand(R.M, c & 1, c >> 1); bits(c & 1); if (R.G.Sp && !(c & 1)) R.G.Sp.form = 0; refresh(); now(); } // c: code
  function home(G, s) { if (!R) return; if (code() !== 2 || R.run || R.cur !== airAt(0, 1)) { R.run = null; R.post = null; R.due = null; R.zero = -1; R.hold = false; stand(R.M, 0, 1); bits(0); if (G.Sp) G.Sp.form = 0; refresh(); G.E.jobs.length = 0; R.cell.n = 0; send(s, null); airs(s, airAt(0, 1), false); } R.want.two = 0; R.want.lean = 1; if (G.Wn.pk) { G.Wn.pk.form = 0; G.Wn.pk.rank = 1; } G.rankWant = 0; } // step s brings the plane home: the folded plane, its ends raised
  // -- a move
  function press(what) { if (!R || !can0()) return; const W = R.want; if (what === 'lean') W.lean = W.lean ? 0 : 1; else W.two = W.two ? 0 : 1; }
  function can0() { const G = R.G; return G.I.live && !G.testing && !G.C.paused && G.K[0] === 1 && G.K[1] === 3; }
  function tick(G) { // once a refresh: a move starts, and what it needs ahead of its pull gets ready a piece at a time
    if (R) sound(G); if (!R || !can0()) return; const S = G.Sp, M = R.M, W = R.want; if (!R.run && !busy() && S && S.form <= 2 && !S.back && !S.wb.on) {
      if (W.lean !== M.lean) { if (!air(G)) return; R.run = { kind: 'lean', ph: 'ready', at: G.C.k, to: W.lean, jobs: forms(leansOf(two()), G.Sx) }; }
      else if (W.two !== two()) { if (!high(G)) return; const l = M.lean, r = (R.run = { kind: W.two ? 'split' : 'join', ph: 'lay', form: W.two ? 0 : 1, then: W.two ? 'second' : 'strip', jobs: [], from: null, round: 0, sent: S.free > G.C.k ? S.free : 0 }), im = inShape(1, l, 1, () => FBF.grown.image(R.St, FBF.grown.whole(R.St, 1), 1)); if (!R.way[l]) { const w = []; for (let k = 0; k < KEYS; k++) r.jobs.push(() => { w[k] = placeAt(k, l); }); r.jobs.push(() => { R.way[l] = w; }); }
        for (let k = 0; k < KEYS; k++) r.jobs.push(() => form(R.way[l][k], im)); r.jobs.push(() => form(airAt(1, l), im)); r.jobs.push(() => form(airAt(0, l), inShape(0, l, 0, () => FBF.grown.image(R.St, FBF.grown.whole(R.St, 0), 0)))); r.knots = []; for (const v of W.two ? [1] : [1, 0.5, 0]) r.jobs.push(goal(r, v, l)); S.form = r.form; hers(); } }
    const r = R.run; if (!r) return; const t0 = performance.now(); while (r.jobs.length && performance.now() - t0 < 3) { const j = r.jobs[0]; if (!(j.next ? !j.next().done : (j(), false))) r.jobs.shift(); }
    if (r.kind === 'lean' && r.ph === 'ready' && !r.jobs.length && G.C.k >= r.at + WALK) { r.ph = 'pull'; r.t0 = G.C.k; r.n = PULL.lean; r.a = M.lean; r.b = r.to; }
  }
  const leansOf = (o) => (o ? R.open : R.shut), forms = (L, Sx) => L.map((A) => () => form(A, { mrk: Sx.mrk, lab: Sx.lab, gone: Sx.gone, main: Sx.main }));
  function* goal(r, v, l) { // the trim (proc/trim.js's twelve numbers) of the plane with two bodies at the place v of the way, where the pull goes to or comes by: with both engines at the end of a split, and else with the first one alone, which stands off the middle of the plane
    const St = R.St, A = v === 1 ? airAt(1, l) : R.way[l][Math.round(v * (KEYS - 1))], here = (f) => inShape(v, l, 1, f), im = here(() => FBF.grown.image(St, FBF.grown.whole(St, 1), 1)), Tr = here(() => { const t = FBF.trim.make(St, A); t.aref = R.aref; A._design = R.aref; return t; }), sx = { on: im.built, c: im.c, M: im.M, mrk: im.mrk, still: r.kind === 'split' ? 0 : ~R.m0 & 255 }; let pull = 0.1, best = null;
    for (let i = 0; i < 4; i++) { const g = here(() => FBF.trim.job(Tr, sx, pull, best ? best.a : NaN, best)); let q; do { q = here(() => g.next()); yield; } while (!q.done); if (!q.value.ok) break; best = q.value; if (Math.abs(best.gam) < 0.003) break; pull = Math.max(0, pull + sx.M * FBF.PHYS.g * Math.sin(-best.gam) / Math.max(1, best.props)); }
    if (best) r.knots.push({ v: v, d: FBF.trim.numbers(best) });
  }
  function strip(r, i, x) { // strip x's number i steps into the pull. In a split it goes from what it was to the plane with two bodies. In a join the second engine stops while she walks to the crank, so the strips go to the trim for one engine first, and then from place to place with the pack
    const K = r.knots; if (r.kind === 'split') return r.from[x] + (K[0].d[x] - r.from[x]) * law(r, i); if (i <= 0) return r.from[x] + (K[0].d[x] - r.from[x]) * smooth(1 + i / WALK);
    const v = 1 - law(r, i); let n = 0; while (n + 2 < K.length && v < K[n + 1].v) n++; const a = K[n], b = K[n + 1] || a, u = a === b ? 0 : (a.v - v) / (a.v - b.v); return a.d[x] + (b.d[x] - a.d[x]) * u; }
  function begin(r, k) { r.ph = 'pull'; r.t0 = Math.max(k, R.G.Sp.free) + WALK; r.n = PULL[r.kind]; r.a = R.M.s; r.b = r.kind === 'split' ? 1 : 0; r.from = null; if (r.b === 0) R.hold = true; }
  function before(G, s) { // the inputs that a move puts into step s, ahead of the log's reading: the trims on their way, and what holds from the move's end on
    if (!R) return; const I = G.I, r = R.run; if (R.post && s >= R.post.s) { for (const q of R.post.list) FBF.inputs.insert(I, s, q[0], q[1], 0, 0); R.post = null; }
    if (r && r.ph === 'pull' && r.kind !== 'lean' && s > r.t0 - (r.kind === 'join' ? WALK : 0)) { const i = s - r.t0; if (!r.from) r.from = FBF.keeper.acts(G.K).slice(); if (r.knots.length && ((i + 600) % 6 === 1 || i >= r.n)) for (let x = 0; x < 12; x++) FBF.inputs.insert(I, s, 9, x, strip(r, i, x), 0); }
  }
  function step(G, s) { // step s gets its shape
    if (!R) return; const r = R.run, M = R.M, C = R.cell; if (R.due && s >= R.due.s) { const d = R.due; R.due = null; airs(s, d.A, true); }
    if (R.zero >= 0 && s >= R.zero && !(r && r.ph === 'pull')) { R.zero = -1; send(s, null); }
    if (!r || r.ph !== 'pull' || s <= r.t0) return; const v = r.a + (r.b - r.a) * law(r, s - r.t0), lean = r.kind === 'lean', K = lean ? leansOf(two()) : R.way[M.lean]; C.was.set(M.P); stand(M, lean ? M.s : v, lean ? v : M.lean);
    const o = C.slide, P = M.P, Sx = G.Sx, m = Sx.m; let w = 0, x = 0, y = 0, z = 0; for (let i = 0; i < R.St.n; i++) { for (let c = 0; c < 3; c++) o[3 * i + c] = P[3 * i + c] - C.was[3 * i + c]; if (Sx.on[i]) { w += m[i]; x += m[i] * o[3 * i]; y += m[i] * o[3 * i + 1]; z += m[i] * o[3 * i + 2]; } } x /= w; y /= w; z /= w; for (let i = 0; i < R.St.n; i++) { o[3 * i] -= x; o[3 * i + 1] -= y; o[3 * i + 2] -= z; } // the plane's balance point keeps its own way
    send(s, o); const A = K[Math.round(v * (K.length - 1))]; if (A !== R.cur) airs(s, A, true); FBF.stands.middle(Sx); if (s - r.t0 >= r.n) done(G, s);
  }
  function done(G, s) { // the pull's last step
    const r = R.run, S = G.Sp, M = R.M; R.zero = s + 1; R.last = { t: s, a: angle(r, r.n), kind: r.kind }; if (r.kind === 'lean') { R.run = null; refresh(); return; }
    if (r.kind === 'split') { bits(1); R.hold = false; R.gave = true; R.run = null; S.form = 1; const l = M.lean, A = airAt(1, l); airs(s, A, true); refresh(); R.post = { s: s + 1, list: [[15, 1], [18, 2]] }; G.rankWant = 2; return; }
    bits(0); S.form = 0; r.ph = 'lay'; r.form = 0; r.then = 'shut'; r.list = null; r.round = 0; r.still = true; refresh();
  }
  // -- the spider's part (proc/spider.js's plan asks): she lays the parts that a form lacks, takes off those that it does not have, and stands still in a pull
  function work(S, Sx, I, k) {
    const r = R && R.St === S.St ? R.run : null; if (!r) return false; if (S.free < k) S.free = k; S.now = 2; S.nx = 0; if (r.kind === 'lean' || r.ph === 'pull') for (let c = 0; c < 3; c++) S.at[c] = St0(R.tool.j, c); // to the crank
    const AH = FBF.spider.AHEAD, St = R.St, nS = St.nS, seen = Sx.step >= r.last;
    if (r.kind === 'lean' || r.ph === 'pull') return true;
    if (r.ph === 'lay') { if (!r.list) { r.list = order(S, r.form, Sx, false); r.i = 0; r.n0 = r.list.length; r.late = 0; } while (S.free < k + AH) { while (r.i < r.list.length && S.mrk[r.list[r.i]] === 0) r.i++; if (r.i >= r.list.length) { r.last = r.n0 ? S.free : r.sent; r.ph = 'look'; r.at = k; break; } const p = r.list[r.i], c = FBF.spider.can(S, p); if (c < 1 || c > 3) { if (r.late++ > 60) { r.last = S.free; r.ph = 'look'; r.at = k; break; } r.list.push(p); r.i++; continue; }
        const s = Math.max(S.free, k) + 1; if (!FBF.inputs.insert(I, s, 7, p, 0, 0)) return true; note(S, s, p); here(S, p); FBF.spider.apply(S, p); S.built++; } return true; }
    if (r.ph === 'look') { if (!seen && k - r.at < 240) return true; if (whole(S, r.form, r.round > 0)) { next(r, S, k); return true; } if (++r.round > 5) { stop(S); return true; } r.list = null; r.ph = 'lay'; return true; }
    if (r.ph === 'strip') { if (!r.list) { r.list = order(S, r.form, Sx, true); r.i = 0; r.n0 = r.list.length; } while (S.free < k + AH) { while (r.i < r.list.length && !up(S, r.list[r.i])) r.i++; if (r.i >= r.list.length) { r.last = r.n0 ? S.free : r.sent; r.ph = 'wait'; r.at = k; break; } const q = r.list[r.i], s = Math.max(S.free, k) + 1; if (!FBF.inputs.insert(I, s, 8, q, 0, 0)) return true; note(S, s, -1 - q); here(S, q); FBF.spider.takeOff(S, q); S.took++; } return true; }
    if (r.ph === 'wait') { if ((!seen && k - r.at < 240) || r.jobs.length || k < r.last + 24) return true; if (!whole(S, r.form, true)) { if (++r.round > 5) { stop(S); return true; } r.list = null; r.ph = 'lay'; r.then = 'strip'; return true; } if (!bare(S, r.form)) { if (++r.round > 5) { stop(S); return true; } r.list = null; r.ph = 'strip'; return true; } r.list = null; if (r.ends) { R.run = null; R.hold = false; R.post = { s: Math.max(k, S.free) + 1, list: [[15, 0], [18, 1]] }; R.G.rankWant = 1; FBF.trim.ask(R.G.Tr); hers(); } else begin(r, k); return true; }
    return true;
  }
  const up = (S, p) => (p < R.St.nS ? (S.mrk[p] & 64) === 0 : S.mrk[p] !== 255), of = (p, f) => ((R.St.fmP[p] >> f) & 1) === 1;
  function here(S, p) { FBF.spider.midOf(S, p); for (let c = 0; c < 3; c++) S.at[c] = S.mid[c]; } // she is at the part that she works on
  function note(S, s, q) { if (S.qn < S.qs.length) { S.qs[S.qn] = s; S.qp[S.qn] = q; S.qv[S.qn] = 0; S.qn++; } S.free = s; }
  function bare(S, f) { for (let p = 0; p < S.mrk.length; p++) if (!of(p, f) && up(S, p)) return false; return true; } // nothing stands that form f does not have. (A part that she sent before the move can go on after the list of what comes off was made)
  function whole(S, f, late) { let n = 0; for (let p = 0; p < S.mrk.length; p++) if (of(p, f) && S.mrk[p] !== 0) { if (p < R.St.nS || !late) return false; n++; } return n <= PAPER; } // late: she looked at it before. A few squares that lost an edge in the folded stack wait then: she mends them after the pull, where they lie open
  function next(r, S, k) { // the form r.form stands whole
    r.list = null; r.round = 0; const l = R.M.lean, s = Math.max(k, S.free) + 1;
    if (r.then === 'second') { r.form = 1; r.then = 'air'; r.ph = 'lay'; S.form = 1; S.ned = FBF.grown.needs(R.St, 1); R.hold = true; } // the plane with one engine is whole: now the second body, folded
    else if (r.then === 'air') { if (r.jobs.length) { r.then = 'air'; r.ph = 'look'; r.at = k; return; } R.due = { s: s, A: R.way[l][0] }; S.free = s; r.ph = 'strip'; r.still = true; } // the air sees the folded sheet of the new paper, and then what crosses comes off
    else if (r.then === 'shut') { R.due = { s: s, A: airAt(0, l) }; S.free = s; r.ph = 'strip'; r.ends = true; r.still = false; } // the parts that join the two halves stand again: the second body comes off
    else r.ph = 'strip'; }
  function stop(S) { R.want.two = two(); R.want.lean = R.M.lean > 0.5 ? 1 : 0; R.run = null; R.hold = false; S.form = two(); R.post = { s: R.G.C.k + 1, list: [[15, two()], [18, 1 + two()]] }; R.G.rankWant = 1 + two(); R.due = { s: R.G.C.k + 1, A: airAt(two(), R.want.lean) }; form(R.due.A, { mrk: R.G.Sx.mrk, lab: R.G.Sx.lab, gone: R.G.Sx.gone, main: R.G.Sx.main }); hers(); FBF.trim.ask(R.G.Tr); R.said = 'The move stopped: a part did not fit.'; } // she goes on as before
  function order(S, f, Sx, off) { // the parts of form f that do not stand whole, in the order in which they go on: each on what stands then, a stick between two standing joints first, then paper, and ahead of the balance point and behind it by turns, so the nose stays level. off: the parts that form f does not have, in the opposite order
    const St = R.St, nS = St.nS, m = nS + St.nQ, P = St.pos, on = new Uint8Array(St.n), up1 = new Uint8Array(m), todo = [], out = [], NO = 0xFFFFFFFF, js = (p) => (p < nS ? [St.lnk[4 * p], St.lnk[4 * p + 1]] : [0, 1, 2, 3].map((e) => St.sq[8 * (p - nS) + e])); for (let p = 0; p < m; p++) { const s = up(S, p); if (off ? s && !of(p, f) : of(p, f) && S.mrk[p] !== 0) todo.push(p); else if (s) up1[p] = 1; }
    for (let k = 0; k < nS; k++) if (up1[k]) { on[St.lnk[4 * k]] = 1; on[St.lnk[4 * k + 1]] = 1; } const L = todo.map((p) => { const j = js(p); let y = 0; for (const i of j) y += P[4 * i + 1] / j.length; let g = 0; if (p < nS) g = (FBF.PHYS.build.stick.mass * St.L64[p]) / FBF.PHYS.build.stick.length; else g = FBF.PHYS.build.paper * 0.0023; return { p: p, j: j, y: y - Sx.c[1], g: g, e: p < nS ? null : [0, 1, 2, 3].map((e) => St.sq[8 * (p - nS) + 4 + e]) }; }), deg = new Uint8Array(St.n); for (let k = 0; k < nS; k++) if (up1[k]) { deg[St.lnk[4 * k]]++; deg[St.lnk[4 * k + 1]]++; }
    let mo = 0, left = L.length; while (left > 0) { let b = -1, bv = 1e9; for (let i = 0; i < left; i++) { const q = L[i]; let v; if (q.p < nS) { const a = on[q.j[0]], c = on[q.j[1]]; if (!a && !c) continue; v = a && c ? 0 : 2 + (deg[a ? q.j[0] : q.j[1]] < 2 ? 1 : 0); } else { if (q.e.some((k) => k !== NO && !up1[k])) continue; v = 1; } v = 10 * v + Math.abs(q.y) + (mo * q.y > 0 ? 5 : 0); if (v < bv) { bv = v; b = i; } } if (b < 0) break; const q = L[b]; L[b] = L[--left]; out.push(q.p); up1[q.p] = 1; mo += q.g * q.y; if (q.p < nS) for (const j of q.j) { on[j] = 1; deg[j]++; } }
    return off ? out.reverse() : out; }
  // -- the crank. She sticks it into the wing over the fuselage and runs round with its arm. For the wing ends its thread goes to both of them. For the bodies it winds up the thread that holds the pack against its spring: she turns it to bring the second body in,
  // and she lets it go to open the pack, so it whirls round while the thread runs out
  const St0 = (j, c) => R.St.pos[4 * j + c], TAU = 2 * Math.PI;
  function socket(M) { // the joints that the crank and its threads hold: the wing's middle rib over the fuselage, the far corner of each wing end, and the second body's wing, nose and tail
    const O = M.open, cy = M.St.cg[1] * 1000, near = (x, y, z) => { let b = -1, m = Infinity; for (let i = 0; i < M.St.n; i++) { const d = Math.hypot(1000 * O[3 * i] - x, 1000 * O[3 * i + 1] + cy - y, 0.5 * (1000 * (O[3 * i + 2] + M.St.cg[2]) - z)); if (d < m) { m = d; b = i; } } return b; }, y = CRANK.y, ends = [];
    for (const q of M.tips.list) if (q.u === M.tips.TI.bays && !q.mid) { const e = q.x + ',' + q.sg, d = Math.abs(1000 * q.y + cy - y), o = ends.find((v) => v.e === e); if (!o) ends.push({ e: e, j: q.i, d: d, x: q.x }); else if (d < o.d) { o.d = d; o.j = q.i; } }
    return { j: near(0, y, 0), ends: ends, far: [near(D, y, 0), near(D, 144, -39), near(D, -384, -10)] }; }
  const angle = (r, i) => TAU * law(r, i) * (r.kind === 'lean' ? (r.to ? 1 : -1) * CRANK.lean : r.kind === 'join' ? HAUL : -HAUL); // rad: how far the crank is turned i steps into the pull
  const Q = { a: 0, up: 0, wound: 0, i: 0, kind: '' };
  function crank(t) { // the crank at the game time t (s), or null: a its turn, up: how far it stands out of its hole (0 to 1), wound: how much thread is on its drum
    if (!R) return null; const k = t * FPS, r = R.run, l = R.last; if (r && r.t0 !== undefined && r.ph === 'pull') { const i = k - r.t0; if (i < -0.2 * FPS) return null; Q.i = i; Q.kind = r.kind; Q.a = angle(r, i); Q.up = Math.max(0, Math.min(1, -i / (0.12 * FPS))); Q.wound = r.kind === 'join' ? law(r, i) : r.kind === 'split' ? 1 - law(r, i) : 0.3; return Q; }
    if (l && k >= l.t - 1 && k < l.t + 0.4 * FPS) { Q.i = 1e9; Q.kind = l.kind; Q.a = l.a; Q.up = Math.max(0, (k - l.t) / FPS - 0.2) / 0.2; Q.wound = l.kind === 'join' ? 1 : l.kind === 'split' ? 0 : 0.3; return Q; } return null; }
  function turns(W, C, S, dt) { // proc/crew.js: her place while she works at the crank. True: it is set here
    const q = crank(W.t); if (!q || !S || q.up > 0.99) return false; const j = R.tool.j, P = R.St.pos, A = CRANK.arm / 1000, way = q.kind === 'split' ? 1 : Math.sign(q.a) || 1, run = q.kind !== 'split' && q.i > 0 && q.i < 1e8; let a = q.a + 0.5 * Math.PI, ra = A, off = -way * 0.62;
    if (q.kind === 'split') { const u = ss(q.i / (0.12 * FPS)); a = 0.5 * Math.PI; ra = A * (1 + 0.75 * u); } // she lets go and jumps clear of the arm
    const b = a + off, c = Math.cos(b), s = Math.sin(b), x = C.p[0], y = C.p[1]; C.p[0] = P[4 * j] + ra * c; C.p[1] = P[4 * j + 1] + ra * s; C.p[2] = P[4 * j + 2] + 0.003; const d = Math.hypot(C.p[0] - x, C.p[1] - y); C.j = j; C.move = null; C.thread = 0; C.tail = false; C.idle = 0; C.stood = 0; for (let e = 0; e < 3; e++) { C.q[e] = S.at[e]; C.was[e] = S.at[e]; }
    C.act = run ? 'walk' : 'rest'; if (run) C.ph += TAU * Math.min(d / 0.05, 9 * dt); const f = q.kind === 'split' ? [-c, -s, 0] : [-way * s, way * c, 0], g = 1 - Math.exp(-20 * dt); let l = 0; for (let e = 0; e < 3; e++) { C.f[e] += g * (f[e] - C.f[e]); C.want[e] = f[e]; C.up[e] = C.u[e] = e === 2 ? 1 : 0; } C.f[2] = 0; l = Math.hypot(C.f[0], C.f[1]) || 1; C.f[0] /= l; C.f[1] /= l; return true; }
  const OW = [0, 0, 0.002], FW = [0, 1, 0], UW = [0, 0, 1], EW = [0, 0, 0], TQ = { a: 0, up: 0, wound: 0, arm: 0 };
  function tool(W, put, look) { // proc/crew.js: the crank's strokes
    const q = W.on ? crank(W.t) : null; if (!q) return; const j = R.tool.j; for (let c = 0; c < 3; c++) EW[c] = W.eye[c] - St0(j, c); TQ.a = q.a + 0.5 * Math.PI; TQ.up = q.up; TQ.wound = q.wound; TQ.arm = CRANK.arm; FBF.crewlook.draw('crank', look, W, put, j, OW, FW, UW, 1, EW, TQ); }
  function lines(v, n, on, t) { // proc/main.js's lines: the crank's threads, from joint to joint
    const q = crank(t); if (!q || q.up > 0.5) return n; const T = R.tool, x = two() || R.M.s > 0 ? 3 : 1, to = q.kind === 'lean' ? T.ends.filter((e) => Math.abs(Math.abs(e.x) - 144) < 1 ? (e.x < 0 || x === 1) : x === 3 && Math.abs(e.x - 432) < 1).map((e) => e.j) : T.far; for (const j of to) { if (!on[j] || !on[T.j] || 4 * n + 8 > v.length) continue; for (const i of [T.j, j]) { v[4 * n] = i; v[4 * n + 1] = 0; v[4 * n + 2] = 0; v[4 * n + 3] = 4.8; n++; } } return n; }
  function room(t) { // m: how far apart the props of the two bodies stand while the second one is in the pack or on its way, for prop t of that body. Its wheel and its blades are folded as long as the first body's take their place. Infinity: nothing is in the way
    if (!R || (R.M.s >= 1 && !(R.run && R.run.kind === 'join' && R.run.ph === 'pull'))) return Infinity; const p = R.St.props[t]; if (!p || !p.length) return Infinity; const x = R.M.span[3 * p[0]]; return Math.abs(x - D) < PACK + 1 ? Math.max(0, St0(p[0], 0)) : Infinity; }
  const fold1 = (t, r, least) => { const d = room(t); return d === Infinity ? r : Math.max(least, Math.min(r, d - r - 0.006)); }; // the radius that a wheel or a prop of the radius r has there
  function noise(k, a) { // one knock of wood or slap of paper (proc/sound.js's kinds), at the newest step that the sound knows
    const H = FBF.hear.H; if (H.en >= 2990) return; const o = 5 * H.en++, E = H.ev; E[o] = H.t; E[o + 1] = k; E[o + 2] = a; E[o + 3] = 0.3 * (Math.random() - 0.5); E[o + 4] = Math.random(); if (H.t > H.until) H.until = H.t; }
  function sound(G) { // the crank's ratchet, a knock for each rib that the pack leaves at its place, and the stops at the end
    const q = crank(G.C.k / FPS), EV = FBF.sound.EV, r = R.run; if (!q) { R.clicks = 0; R.locks = 0; return; } const c = Math.floor(Math.abs(q.a) / TAU * 8); if (q.kind !== 'split' && q.up === 0 && c > R.clicks) noise(EV.tap, 0.22 + 0.1 * Math.random()); R.clicks = c;
    if (r && r.kind === 'split' && r.ph === 'pull') { let n = 0; for (let x = P0; x < D + P0; x += P0) if (x - folded(x) - R.M.s * D <= 0) n++; if (n > R.locks) noise(EV.tap, 0.5 + 0.06 * n); R.locks = n; } else if (R.locks > 0) { R.locks = 0; for (const a of [1, 0.9, 0.7]) noise(EV.tap, a); noise(EV.flap, 1); noise(EV.flap, 0.8); } }
  // -- the rest of the page asks
  const trims = () => !!R && !!R.run && (R.run.ph === 'pull' || (R.run.kind !== 'lean' && !!R.run.still)), mask = (m) => (R && R.m0 && (R.hold || !two()) ? m & R.m0 : m), gives = () => !!R && (R.gave || (!!R.run && R.run.kind === 'split')), live = () => !!R, quick = () => !!R && !!R.run && (R.run.ph === 'lay' || R.run.ph === 'strip'), crosses = (f) => !!R && (f === 0) !== (two() === 0);
  function rank(d) { if (!R) return false; const r = R.G.Wn.pk.rank; if ((r === 1 && d > 0) || (r === 2 && d < 0)) { R.want.two = d > 0 ? 1 : 0; return true; } return false; } // the page's own promote and demote between one engine and two are this move
  function say() { const r = R && R.run; if (!r) return R && R.said ? ' ' + R.said : ''; R.said = ''; const n = r.list ? Math.min(r.i, r.n0) + ' of ' + r.n0 : ''; return ' ' + (r.kind === 'lean' ? (r.to ? 'The spider turns the crank: the wing ends rise.' : 'The spider turns the crank back: the wing ends go flat.') : r.ph === 'pull' ? (r.kind === 'split' ? 'She lets the crank go: the second body snaps out.' : 'She winds the crank: the second body comes in.') : r.ph === 'lay' ? (r.then === 'second' ? 'The spider completes the plane first: ' : r.then === 'air' ? 'The spider builds the second body around the side of the first: ' : 'The spider joins the two halves: ') + n + '.' : r.ph === 'strip' ? 'The spider takes off what this plane does not have: ' + n + '.' : 'The spider looks at her work.'); }
  function show(G) { // the two buttons, once a drawn frame
    const a = G.el.mvEnds, b = G.el.mvBody, up4 = high(G); if (!a || !R) return; const on = can0() && G.grow; if (a.parentNode.hidden === on) a.parentNode.hidden = !on; if (!on) return; const put = (e, t, d) => { if (e.textContent !== t) e.textContent = t; if (e.disabled !== d) e.disabled = d; }, ok = air(G), r = R.run, W = R.want, many = !!G.Sp && G.Sp.form > 2;
    put(a, r && r.kind === 'lean' ? (r.to ? 'Ends rise' : 'Ends go flat') : !r && W.lean !== R.M.lean ? 'Ends wait' : R.M.lean > 0.5 ? 'Ends flat' : 'Ends up', !!r || !ok || many); put(b, r && r.kind !== 'lean' ? (r.kind === 'split' ? 'Splits' : 'Joins') : W.two !== two() ? (W.two ? 'Split waits' : 'Join waits') : (two() ? 'Join bodies' : 'Split body') + (up4 ? '' : ': fly higher'), !!r || (!up4 && W.two === two()) || many); } // it waits while she mends the plane, or until the plane is high enough; one more press calls it off
  const air = (G) => G.ring.newest >= 0 && !FBF.keeper.low(G.Wn, G.ring, G.ring.newest);
  function high(G) { const n = G.ring.newest; if (n < 0) return false; const o = FBF.ring.at(G.ring, n), f = G.ring.f; return f[o + 3] - FBF.world.heightAt(G.Wn, f[o + 1], f[o + 2]) > ROOM; } // she carries both bodies on one wing and one engine for some seconds, and the plane sinks about 2 m meanwhile
  return { union: union, outs: outs, folded: folded, roll: roll, hug: hug, attach: attach, places: places, shape: shape, stand: stand, way: way, airOf: airOf, squares: squares, outline: outline, lattice: lattice, grid: grid, rows: rows, solved: solved, NEAR: NEAR, D: D,
    first: first, fold: fold, cruise: cruise, gpu: gpu, solve0: solve0, wire: wire, code: code, busy: busy, load: load, home: home, press: press, tick: tick, before: before, step: step, alone: alone, both: both, work: work, trims: trims, mask: mask, gives: gives, live: live, crosses: crosses, rank: rank, say: say, show: show, turns: turns, quick: quick, tool: tool, lines: lines, fold1: fold1, it: () => R };
})();
