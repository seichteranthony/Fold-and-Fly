/* ==== FBF:ENGINE BEGIN ==== */
/*
  Fold -> Build -> Fly: crease engine (build 01).
  Pure functions, no DOM. The page and the headless runner both use this code.

  Pipeline (spec A1, as amended in build 01):
    FoldList -> flat folds (2D reflect and stack) -> pose folds (split all layers)
             -> rigid bodies and hinges -> 3D pose -> mass properties, panels, symmetry
  Units: SI (m, kg, rad inside; degrees in fold records).
*/
var FBF = (function () {
  'use strict';

  const BUILD = { id: 'b94', title: 'The frame bends on through a rebuild, in the shapes it had, until its own shapes take its motion over', date: '2026-12-02' };

  /* Physical constants. Only the ones this build uses. */
  const PHYSICS = {
    paper: {
      width: 0.210,        // m, A4 short side (span direction, x)
      height: 0.297,       // m, A4 long side (flight direction, nose at +y)
      arealDensity: 0.080, // kg/m^2 (80 g/m^2 copy paper)
      thickness: 0.0001    // m per layer
    }
  };

  /* Solver tolerances. Geometry is in meters. */
  const TOL = {
    lin: 1e-7,       // a vertex closer than this to a line sits on the line
    len: 1e-6,       // shortest segment that counts
    area: 1e-10,     // smallest piece a split may create (m^2)
    moveArea: 1e-6,  // a fold must move at least 1 mm^2 of paper
    overlap: 1e-9,   // smallest overlap that counts for stacking (m^2)
    refDist: 0.005,  // a fold line stays at least 5 mm from its reference point
    minFold: 0.002,  // a fold line crosses at least 2 mm of paper
    rootOffset: 0.010 // the root point sits 10 mm right of the center crease
  };

  let FACE_SEQ = 1;

  /* ---------- vector helpers ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]);
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  const v3 = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  };

  /* 3x3 matrices, row-major arrays of 9. */
  const m3 = {
    id: () => [1, 0, 0, 0, 1, 0, 0, 0, 1],
    mul: (A, B) => {
      const C = new Array(9);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      }
      return C;
    },
    vec: (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]],
    rot: (axis, ang) => { // Rodrigues, axis must be unit length
      const x = axis[0], y = axis[1], z = axis[2], c = Math.cos(ang), s = Math.sin(ang), C = 1 - c;
      return [c + x * x * C, x * y * C - z * s, x * z * C + y * s,
        y * x * C + z * s, c + y * y * C, y * z * C - x * s,
        z * x * C - y * s, z * y * C + x * s, c + z * z * C];
    },
    tr: (A) => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]]
  };

  /* Rigid transform {R, t}: p -> R p + t. */
  const xf = {
    id: () => ({ R: m3.id(), t: [0, 0, 0] }),
    apply: (T, p) => v3.add(m3.vec(T.R, p), T.t),
    compose: (T1, T2) => ({ R: m3.mul(T1.R, T2.R), t: v3.add(m3.vec(T1.R, T2.t), T1.t) }), // T1 after T2
    about: (axis, ang, Q) => { const R = m3.rot(axis, ang); return { R, t: v3.sub(Q, m3.vec(R, Q)) }; }
  };

  /* ---------- polygon helpers (2D, CCW) ---------- */
  function polyArea(P) {
    let a = 0;
    for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - p[1] * q[0]; }
    return a / 2;
  }
  function polyCentroid(P) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], k = p[0] * q[1] - p[1] * q[0];
      a += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k;
    }
    if (Math.abs(a) < 1e-18) { let sx = 0, sy = 0; for (const p of P) { sx += p[0]; sy += p[1]; } return [sx / P.length, sy / P.length]; }
    return [cx / (3 * a), cy / (3 * a)];
  }
  function bbox(P) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    return [x0, y0, x1, y1];
  }
  /* Strictly inside a CCW convex polygon by more than `margin` meters. */
  function pointIn(P, q, margin) {
    const m = margin === undefined ? 1e-9 : margin;
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i], r = P[(i + 1) % n], dx = r[0] - p[0], dy = r[1] - p[1], L = Math.hypot(dx, dy);
      if (L < 1e-12) continue;
      if ((dx * (q[1] - p[1]) - dy * (q[0] - p[0])) / L <= m) return false;
    }
    return true;
  }
  /* Sutherland-Hodgman: convex subject clipped by convex clip (both CCW). */
  function clipConvex(S, C) {
    let out = S;
    for (let i = 0; i < C.length && out.length; i++) {
      const a = C[i], b = C[(i + 1) % C.length], e = sub(b, a);
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length];
        const sp = crs(e, sub(p, a)), sq = crs(e, sub(q, a));
        if (sp >= 0) out.push(p);
        if ((sp >= 0) !== (sq >= 0)) out.push(lerp(p, q, sp / (sp - sq)));
      }
    }
    return out;
  }
  function overlaps(P, Q) {
    const a = bbox(P), b = bbox(Q);
    if (a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]) return false;
    const I = clipConvex(P, Q);
    return I.length >= 3 && polyArea(I) > TOL.overlap;
  }

  /* ---------- the sheet ---------- */
  /* Edge provenance u: top and bottom run left to right, left and right run top to bottom. */
  function sheetFace(paper) {
    const w = paper.width / 2, h = paper.height / 2;
    const P = [[-w, -h], [w, -h], [w, h], [-w, h]];
    return {
      id: FACE_SEQ++, P: P, H: P.map((p) => p.slice()),
      E: [{ label: 'bottom', u0: 0, u1: 1 }, { label: 'right', u0: 1, u1: 0 }, { label: 'top', u0: 1, u1: 0 }, { label: 'left', u0: 0, u1: 1 }],
      layer: 0, flip: false, M: [1, 0, 0, 1, 0, 0], tag: null
    };
  }

  /* ---------- split and reflect ---------- */
  /* Split face f by the line through A with unit normal n. Returns [positiveSide, negativeSide]. */
  function splitFace(f, A, n, lineU, label) {
    const P = f.P, N = P.length, s = new Array(N);
    let hasPos = false, hasNeg = false;
    for (let i = 0; i < N; i++) {
      let v = (P[i][0] - A[0]) * n[0] + (P[i][1] - A[1]) * n[1];
      if (Math.abs(v) < TOL.lin) v = 0;
      s[i] = v;
      if (v > 0) hasPos = true; else if (v < 0) hasNeg = true;
    }
    if (!hasNeg) return [f, null];
    if (!hasPos) return [null, f];
    const pos = [], neg = [];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, e = f.E[i];
      const vi = { p: P[i], h: f.H[i], on: s[i] === 0, ein: i, uS: e.u0, uE: f.E[(i - 1 + N) % N].u1 };
      if (s[i] >= 0) pos.push(vi);
      if (s[i] <= 0) neg.push(vi);
      if ((s[i] > 0 && s[j] < 0) || (s[i] < 0 && s[j] > 0)) {
        const t = s[i] / (s[i] - s[j]), u = e.u0 + (e.u1 - e.u0) * t;
        const x = { p: lerp(P[i], P[j], t), h: lerp(f.H[i], f.H[j], t), on: true, ein: i, uS: u, uE: u };
        pos.push(x); neg.push(x);
      }
    }
    const build = (seq) => {
      const E = [];
      for (let k = 0; k < seq.length; k++) {
        const a = seq[k], b = seq[(k + 1) % seq.length];
        if (a.on && b.on) E.push({ label: label, u0: lineU(a.p), u1: lineU(b.p), f0: f.flip });
        else E.push({ label: f.E[a.ein].label, u0: a.uS, u1: b.uE, f0: f.E[a.ein].f0 });
      }
      return { id: FACE_SEQ++, P: seq.map((v) => v.p), H: seq.map((v) => v.h), E: E, layer: f.layer, flip: f.flip, M: f.M, tag: f.tag };
    };
    const fp = build(pos), fn = build(neg);
    const ap = polyArea(fp.P), an = polyArea(fn.P);
    if (ap < TOL.area || an < TOL.area) return ap >= an ? [f, null] : [null, f];
    return [fp, fn];
  }

  /* Reflect a face across the line through A with unit direction d. Keeps CCW order. */
  function reflectFace(f, A, d) {
    const N = f.P.length, P = [], H = [], E = [];
    const refl = (p) => { const vx = p[0] - A[0], vy = p[1] - A[1], k = 2 * (vx * d[0] + vy * d[1]); return [A[0] + k * d[0] - vx, A[1] + k * d[1] - vy]; };
    for (let k = 0; k < N; k++) { const i = (N - k) % N; P.push(refl(f.P[i])); H.push(f.H[i]); }
    for (let k = 0; k < N; k++) { const e = f.E[(N - k - 1) % N]; E.push({ label: e.label, u0: e.u1, u1: e.u0, f0: e.f0 }); }
    const R = [2 * d[0] * d[0] - 1, 2 * d[0] * d[1], 2 * d[0] * d[1], 2 * d[1] * d[1] - 1];
    const c = [A[0] - (R[0] * A[0] + R[1] * A[1]), A[1] - (R[2] * A[0] + R[3] * A[1])];
    const m = f.M;
    const M = [R[0] * m[0] + R[1] * m[2], R[0] * m[1] + R[1] * m[3], R[2] * m[0] + R[3] * m[2], R[2] * m[1] + R[3] * m[3],
      R[0] * m[4] + R[1] * m[5] + c[0], R[2] * m[4] + R[3] * m[5] + c[1]];
    return { id: f.id, P: P, H: H, E: E, layer: f.layer, flip: !f.flip, M: M, tag: f.tag };
  }

  /* ---------- outline chains (anchors live on these) ---------- */
  /*
    For each wanted label, find the parts of face edges with that label that lie on the
    outline of the paper (paper on one side only), then merge them into straight chains.
    A chain carries u (the provenance parameter) at both ends, low u first.
  */
  function outlineChains(faces, labels) {
    const want = new Set(labels), pieces = new Map();
    for (const F of faces) {
      const N = F.P.length;
      for (let i = 0; i < N; i++) {
        const e = F.E[i];
        if (!want.has(e.label)) continue;
        const p = F.P[i], q = F.P[(i + 1) % N], d = sub(q, p), L = len(d);
        if (L < TOL.len) continue;
        const out = [d[1] / L, -d[0] / L];
        const ts = [0, 1];
        for (const G of faces) {
          if (G === F) continue;
          const M = G.P.length;
          for (let j = 0; j < M; j++) {
            const r = G.P[j], s2 = G.P[(j + 1) % M], es = sub(s2, r), den = crs(d, es);
            if (Math.abs(den) < 1e-18) {
              const off = Math.abs(crs(d, sub(r, p))) / L;
              if (off < TOL.lin) {
                const tr = dot(sub(r, p), d) / (L * L), ts2 = dot(sub(s2, p), d) / (L * L);
                if (tr > 0 && tr < 1) ts.push(tr);
                if (ts2 > 0 && ts2 < 1) ts.push(ts2);
              }
              continue;
            }
            const w = sub(r, p), t = crs(w, es) / den, u = crs(w, d) / den;
            if (t > 0 && t < 1 && u > -1e-9 && u < 1 + 1e-9) ts.push(t);
          }
        }
        ts.sort((a, b) => a - b);
        for (let k = 0; k + 1 < ts.length; k++) {
          const t0 = ts[k], t1 = ts[k + 1];
          if ((t1 - t0) * L < TOL.len) continue;
          const tm = (t0 + t1) / 2, mpt = [p[0] + d[0] * tm + out[0] * 1e-6, p[1] + d[1] * tm + out[1] * 1e-6];
          let covered = false;
          for (const G of faces) { if (pointIn(G.P, mpt, 1e-9)) { covered = true; break; } }
          if (covered) continue;
          let a = lerp(p, q, t0), b = lerp(p, q, t1), ua = e.u0 + (e.u1 - e.u0) * t0, ub = e.u0 + (e.u1 - e.u0) * t1;
          if (ua > ub) { const tp = a; a = b; b = tp; const tu = ua; ua = ub; ub = tu; }
          if (!pieces.has(e.label)) pieces.set(e.label, []);
          pieces.get(e.label).push({ a: a, b: b, ua: ua, ub: ub });
        }
      }
    }
    const chains = new Map();
    for (const [label, list] of pieces) {
      list.sort((x, y) => x.ua - y.ua);
      const out = [];
      for (const pc of list) {
        const cur = out[out.length - 1];
        if (cur) {
          const span = cur.ub - cur.ua;
          const dir = sub(cur.b, cur.a), L = len(dir);
          const collinear = L > 0 && Math.abs(crs(dir, sub(pc.a, cur.a))) / L < 1e-6 && Math.abs(crs(dir, sub(pc.b, cur.a))) / L < 1e-6;
          // position of pc.a predicted by the current chain's u scale
          const pred = span > 1e-12 ? lerp(cur.a, cur.b, (pc.ua - cur.ua) / span) : cur.b;
          if (collinear && pc.ua <= cur.ub + 1e-7 && dist(pred, pc.a) < 1e-6) {
            if (pc.ub > cur.ub) { cur.ub = pc.ub; cur.b = pc.b; }
            continue;
          }
        }
        out.push({ a: pc.a.slice(), b: pc.b.slice(), ua: pc.ua, ub: pc.ub });
      }
      chains.set(label, out);
    }
    return chains;
  }

  function resolveAnchor(anchor, chains) {
    const list = chains.get(anchor.edge);
    if (!list || list.length === 0) return { err: 'edge ' + anchor.edge + ' is not on the outline' };
    if (list.length > 1) return { err: 'edge ' + anchor.edge + ' is split on the outline' };
    const c = list[0];
    if (dist(c.a, c.b) < TOL.len) return { err: 'edge ' + anchor.edge + ' has no length' };
    return { p: lerp(c.a, c.b, anchor.t), chain: c };
  }

  /* Where the infinite line A->B lies inside paper, as merged u intervals (A at 0, B at 1). */
  function lineCover(faces, A, B) {
    const d = sub(B, A), L = len(d), iv = [];
    for (const F of faces) {
      let lo = -Infinity, hi = Infinity, ok = true;
      for (let i = 0, n = F.P.length; i < n && ok; i++) {
        const p = F.P[i], q = F.P[(i + 1) % n], e = sub(q, p), nin = [-e[1], e[0]];
        const num = dot(nin, sub(A, p)), den = dot(nin, d);
        if (Math.abs(den) < 1e-18) { if (num < 0) ok = false; continue; }
        const t = -num / den;
        if (den > 0) { if (t > lo) lo = t; } else if (t < hi) hi = t;
      }
      if (ok && (hi - lo) * L > TOL.len) iv.push([lo, hi]);
    }
    iv.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const v of iv) {
      const last = out[out.length - 1];
      if (last && v[0] <= last[1] + TOL.len / L) { if (v[1] > last[1]) last[1] = v[1]; } else out.push(v.slice());
    }
    return { intervals: out, L: L };
  }
  function singleChord(faces, A, B) {
    const c = lineCover(faces, A, B);
    if (c.L < TOL.minFold) return 'fold line is shorter than 2 mm';
    if (c.intervals.length !== 1) return 'fold line crosses the paper more than once';
    const iv = c.intervals[0];
    if (Math.abs(iv[0]) * c.L > 1e-6 || Math.abs(iv[1] - 1) * c.L > 1e-6) return 'fold line runs past its anchors';
    return null;
  }

  /* ---------- fold lists, mirrors, parameters ---------- */
  const MIRROR_EDGE = {
    left: 'right', right: 'left', top: 'top', bottom: 'bottom', center: 'center',
    noseL1: 'noseR1', noseR1: 'noseL1', noseL2: 'noseR2', noseR2: 'noseL2',
    wingL: 'wingR', wingR: 'wingL', trimL: 'trimR', trimR: 'trimL', axisTop: 'axisTop', axisBottom: 'axisBottom', spine: 'spine'
  };
  const FLIP_T = new Set(['top', 'bottom', 'axisTop', 'axisBottom']);
  /*
    Axis anchors belong to the center crease, the mirror reference. axisTop and axisBottom
    are points on the sheet's top and bottom lines, t = 0.5 on the center line. The crease
    runs through both points and is clipped to the folded paper, so it stays on the mirror
    axis however the mirrored folds move.
  */
  const isAxis = (e) => e === 'axisTop' || e === 'axisBottom';
  function axisPoint(a) {
    const W = PHYSICS.paper.width, H = PHYSICS.paper.height;
    if (a.edge === 'axisTop') return [(a.t - 0.5) * W, H / 2];
    if (a.edge === 'axisBottom') return [(a.t - 0.5) * W, -H / 2];
    return null;
  }
  function mirrorAnchor(a) {
    return { edge: MIRROR_EDGE[a.edge] || a.edge, t: FLIP_T.has(a.edge) ? 1 - a.t : a.t };
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function byId(list, id) { for (const f of list) if (f.id === id) return f; return null; }

  /* Copy the list and fill in the anchors of linked mirror folds from their source. */
  function normalize(list) {
    const L = clone(list);
    for (const f of L) {
      if (f.mirrorOf && f.linked) {
        const s = byId(L, f.mirrorOf);
        if (!s) continue;
        f.anchorA = mirrorAnchor(s.anchorA); f.anchorB = mirrorAnchor(s.anchorB);
        f.angle = s.angle; f.kind = s.kind; f.sharpness = s.sharpness; f.mode = s.mode;
      }
    }
    return L;
  }
  function getParam(list, id, param) {
    const f = byId(normalize(list), id);
    if (!f) return NaN;
    if (param === 'a') return f.anchorA.t;
    if (param === 'b') return f.anchorB.t;
    if (param === 'angle') return f.angle;
    return NaN;
  }
  /* Set one parameter. A linked mirror fold passes the edit to its source. */
  function withParam(list, id, param, v) {
    const L = normalize(list);
    let f = byId(L, id);
    if (!f) return L;
    if (f.mirrorOf && f.linked) {
      const s = byId(L, f.mirrorOf);
      if (param === 'angle') s.angle = v;
      else {
        const k = param === 'a' ? 'anchorA' : 'anchorB';
        s[k] = { edge: s[k].edge, t: FLIP_T.has(s[k].edge) ? 1 - v : v };
      }
    } else if (param === 'angle') f.angle = v;
    else if (param === 'a') f.anchorA = { edge: f.anchorA.edge, t: v };
    else if (param === 'b') f.anchorB = { edge: f.anchorB.edge, t: v };
    return normalize(L);
  }
  function setLinked(list, id, linked) {
    const L = normalize(list), f = byId(L, id);
    if (f && f.mirrorOf) f.linked = !!linked;
    else if (f) for (const g of L) if (g.mirrorOf === id) g.linked = !!linked;
    return normalize(L);
  }
  /* Link or unlink a mirror pair. A link that would make the plane illegal is refused. */
  function tryLink(list, id, linked) {
    const L2 = setLinked(list, id, linked), r = solve(L2, { light: true });
    return r.ok ? { list: L2, ok: true } : { list: normalize(list), ok: false, err: r.err };
  }
  function paramRange(list, id, param) {
    const f = byId(list, id);
    if (f && f.mode === 'part') return param === 'a' ? [0, 1] : [f.anchorA.t, f.anchorA.t];
    if (param === 'angle') return f && f.mode === 'pose' ? [0, 180] : [180, 180];
    return [0, 1];
  }

  /* ---------- phase 1: flat folds ---------- */
  const R0 = [0, 0]; // sheet center: the paper there never moves in a flat fold

  function applyFlatFold(faces, fold, A, B, tag) {
    const d0 = sub(B, A), L = len(d0);
    const d = mul(d0, 1 / L), n = [-d[1], d[0]];
    const lineU = (p) => dot(sub(p, A), d0) / (L * L);
    const r = dot(sub(R0, A), n);
    if (Math.abs(r) < TOL.refDist) return { err: 'fold line passes too close to the sheet center' };
    const fixed = [], moving = [];
    for (const f of faces) {
      const pr = splitFace(f, A, n, lineU, fold.id);
      const keep = r > 0 ? pr[0] : pr[1], move = r > 0 ? pr[1] : pr[0];
      if (keep) fixed.push(keep);
      if (move) moving.push(move);
    }
    let am = 0, af = 0;
    for (const m of moving) am += polyArea(m.P);
    for (const f of fixed) af += polyArea(f.P);
    if (am < TOL.moveArea) return { err: 'fold moves no paper' };
    if (af < TOL.moveArea) return { err: 'fold leaves no paper behind' };
    const hits = new Set();
    for (const m of moving) if (m.tag) hits.add(m.tag);
    const moved = moving.map((m) => { const r2 = reflectFace(m, A, d); r2.tag = tag; return r2; });
    const valley = fold.kind !== 'mountain';
    let lmax = -Infinity, lmin = Infinity;
    for (const m of moving) { if (m.layer > lmax) lmax = m.layer; if (m.layer < lmin) lmin = m.layer; }
    let base = null;
    const over = new Set(); // tags of the paper this fold lands on
    for (const f of fixed) {
      for (const m of moved) {
        if (overlaps(f.P, m.P)) { if (f.tag) over.add(f.tag); base = base === null ? f.layer : (valley ? Math.max(base, f.layer) : Math.min(base, f.layer)); break; }
      }
    }
    if (base === null) { base = valley ? -Infinity : Infinity; for (const f of fixed) base = valley ? Math.max(base, f.layer) : Math.min(base, f.layer); }
    for (const m of moved) m.layer = valley ? base + 1 + (lmax - m.layer) : base - 1 - (m.layer - lmin);
    return { faces: fixed.concat(moved), moving: moving, moved: moved, fixed: fixed, n: n, d: d, hits: hits, over: over };
  }

  /* ---------- phase 2: pose folds ---------- */
  function rootPoint(A, B) {
    const d = sub(B, A), L = len(d), nl = [-d[1] / L, d[0] / L];
    return add(lerp(A, B, 0.5), mul(nl, TOL.rootOffset));
  }
  function segCross(a, b, c, e) { // proper crossing of segments ab and ce in their interiors
    const r = sub(b, a), s = sub(e, c), den = crs(r, s);
    if (Math.abs(den) < 1e-18) return false;
    const w = sub(c, a), t = crs(w, s) / den, u = crs(w, r) / den;
    const et = 1e-6 / len(r), eu = 1e-6 / len(s);
    return t > et && t < 1 - et && u > eu && u < 1 - eu;
  }

  /*
    Build the pose structure: split every layer along each pose line, give each face its
    set of moving folds, check the folds nest, and work out each hinge.
  */
  function poseStructure(flatFaces, poseFolds) {
    const labels = [];
    for (const f of poseFolds) labels.push(f.anchorA.edge, f.anchorB.edge);
    const chains = outlineChains(flatFaces, labels);
    const lines = [];
    for (const f of poseFolds) {
      if (isAxis(f.anchorA.edge) || isAxis(f.anchorB.edge)) {
        const p1 = axisPoint(f.anchorA), p2 = axisPoint(f.anchorB);
        if (!p1 || !p2) return { err: f.id + ': both anchors must be axis anchors', fold: f.id };
        const c = lineCover(flatFaces, p1, p2);
        if (c.intervals.length !== 1) return { err: f.id + ': fold line crosses the paper more than once', fold: f.id };
        const A = lerp(p1, p2, c.intervals[0][0]), B = lerp(p1, p2, c.intervals[0][1]);
        if (dist(A, B) < TOL.minFold) return { err: f.id + ': fold line is shorter than 2 mm', fold: f.id };
        lines.push({ fold: f, A: A, B: B });
        continue;
      }
      const a = resolveAnchor(f.anchorA, chains), b = resolveAnchor(f.anchorB, chains);
      if (a.err) return { err: f.id + ': ' + a.err, fold: f.id };
      if (b.err) return { err: f.id + ': ' + b.err, fold: f.id };
      const bad = singleChord(flatFaces, a.p, b.p);
      if (bad) return { err: f.id + ': ' + bad, fold: f.id };
      lines.push({ fold: f, A: a.p, B: b.p });
    }
    const cl = lines.find((l) => l.fold.id === 'center');
    if (!cl) return { err: 'the fold list has no center crease', fold: null };
    const R1 = rootPoint(cl.A, cl.B);
    for (const l of lines) {
      const d0 = sub(l.B, l.A), L = len(d0);
      l.d = mul(d0, 1 / L); l.n = [-l.d[1], l.d[0]]; l.L = L;
      const r = dot(sub(R1, l.A), l.n);
      if (l.fold.id !== 'center' && Math.abs(r) < TOL.refDist) return { err: l.fold.id + ': fold line passes too close to the root of the plane', fold: l.fold.id };
      l.rootSide = r > 0 ? 1 : -1;
      l.nm = mul(l.n, -l.rootSide); // unit normal toward the moving side
    }
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      if (segCross(lines[i].A, lines[i].B, lines[j].A, lines[j].B)) {
        return { err: lines[j].fold.id + ': crosses ' + lines[i].fold.id + ' inside the paper', fold: lines[j].fold.id };
      }
    }
    let faces = flatFaces.map((f) => Object.assign({}, f));
    for (const l of lines) {
      const A = l.A, d0 = sub(l.B, l.A), L2 = l.L * l.L;
      const lineU = (p) => dot(sub(p, A), d0) / L2;
      const next = [];
      for (const f of faces) {
        const pr = splitFace(f, A, l.n, lineU, l.fold.id);
        if (pr[0]) next.push(pr[0]);
        if (pr[1]) next.push(pr[1]);
      }
      faces = next;
    }
    const K = lines.length;
    const moveSets = lines.map(() => new Set());
    const areas = new Array(K).fill(0);
    for (const f of faces) {
      const c = polyCentroid(f.P);
      f.mask = new Array(K);
      for (let k = 0; k < K; k++) {
        const side = dot(sub(c, lines[k].A), lines[k].n) > 0 ? 1 : -1;
        f.mask[k] = side !== lines[k].rootSide;
        if (f.mask[k]) { moveSets[k].add(f.id); areas[k] += polyArea(f.P); }
      }
    }
    for (let k = 0; k < K; k++) if (areas[k] < TOL.moveArea) return { err: lines[k].fold.id + ': fold moves no paper', fold: lines[k].fold.id };
    // nesting: every two moving sets are disjoint or one holds the other
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) {
      const a = moveSets[i], b = moveSets[j];
      let inter = 0; for (const x of a) if (b.has(x)) inter++;
      if (inter !== 0 && inter !== a.size && inter !== b.size) {
        return { err: lines[j].fold.id + ': overlaps ' + lines[i].fold.id + ' without nesting', fold: lines[j].fold.id };
      }
    }
    // parent of each fold: the smallest fold whose moving set strictly holds it
    for (let k = 0; k < K; k++) {
      let best = -1;
      for (let j = 0; j < K; j++) {
        if (j === k || areas[j] <= areas[k]) continue;
        let all = true; for (const x of moveSets[k]) if (!moveSets[j].has(x)) { all = false; break; }
        if (all && (best < 0 || areas[j] < areas[best])) best = j;
      }
      lines[k].parent = best;
    }
    const t = PHYSICS.paper.thickness;
    for (let k = 0; k < K; k++) {
      const l = lines[k], par = l.parent;
      let mTop = -Infinity, mBot = Infinity, pTop = -Infinity, pBot = Infinity;
      for (const f of faces) {
        const z = f.layer * t;
        if (f.mask[k]) { if (z > mTop) mTop = z; if (z < mBot) mBot = z; } else if (par < 0 || f.mask[par]) { if (z > pTop) pTop = z; if (z < pBot) pBot = z; }
      }
      if (pTop === -Infinity) { pTop = 0; pBot = 0; }
      l.h = l.fold.kind === 'mountain' ? (pBot + mBot - t) / 2 : (pTop + mTop + t) / 2;
      l.axis = [l.nm[1], -l.nm[0], 0];
      l.sign = l.fold.kind === 'mountain' ? -1 : 1;
    }
    // each face: its moving folds, outermost first
    for (const f of faces) {
      const ks = [];
      for (let k = 0; k < K; k++) if (f.mask[k]) ks.push(k);
      ks.sort((a, b) => areas[b] - areas[a]);
      f.chain = ks;
      f.body = ks.map((k) => lines[k].fold.id).join('>') || 'root';
    }
    const rootFaces = faces.filter((f) => f.chain.length === 0);
    if (rootFaces.length === 0) return { err: 'no paper stays at the root of the plane', fold: 'center' };
    return { faces: faces, lines: lines, R1: R1, areas: areas, centerIndex: lines.indexOf(cl) };
  }

  /* Pose the structure. `angles` (degrees by fold id) overrides the fold angles. */
  function pose(S, angles) {
    const t = PHYSICS.paper.thickness, K = S.lines.length;
    const rot = S.lines.map((l) => {
      const deg = angles && angles[l.fold.id] !== undefined ? angles[l.fold.id] : l.fold.angle;
      return xf.about(l.axis, l.sign * deg * Math.PI / 180, [l.A[0], l.A[1], l.h]);
    });
    const cache = new Map(), out = [];
    for (const f of S.faces) {
      let T = cache.get(f.body);
      if (!T) { T = xf.id(); for (const k of f.chain) T = xf.compose(T, rot[k]); cache.set(f.body, T); }
      const z = f.layer * t;
      out.push({ src: f, V: f.P.map((p) => xf.apply(T, [p[0], p[1], z])), T: T });
    }
    // body frame from the center crease (spine) and the bisector of the keel halves
    const c = S.lines[S.centerIndex];
    const fwd = v3.norm([c.A[0] - c.B[0], c.A[1] - c.B[1], 0]);
    const uRoot = [-c.nm[0], -c.nm[1], 0];
    const uChild = m3.vec(rot[S.centerIndex].R, [c.nm[0], c.nm[1], 0]);
    // the keel bisector; as the center crease opens flat it turns smoothly to the sheet normal
    let up = v3.add(uRoot, uChild);
    up = v3.sub(up, v3.mul(fwd, v3.dot(up, fwd)));
    up = v3.len(up) < 1e-9 ? [0, 0, 1] : v3.norm(up);
    const right = v3.cross(fwd, up);
    const nose = [c.A[0], c.A[1], c.h];
    return { faces: out, frame: { x: right, y: fwd, z: up }, nose: nose, rot: rot };
  }

  /* ---------- mass properties ---------- */
  function massProps(faces3) {
    const sigma = PHYSICS.paper.arealDensity;
    let m = 0; const f1 = [0, 0, 0]; const S = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const F of faces3) {
      const V = F.V;
      for (let i = 1; i + 1 < V.length; i++) {
        const a = V[0], b = V[i], c = V[i + 1];
        const A = v3.len(v3.cross(v3.sub(b, a), v3.sub(c, a))) / 2;
        if (A <= 0) continue;
        const mm = sigma * A, s = v3.add(v3.add(a, b), c);
        m += mm;
        for (let k = 0; k < 3; k++) f1[k] += mm * s[k] / 3;
        for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
          S[r * 3 + q] += (mm / 12) * (a[r] * a[q] + b[r] * b[q] + c[r] * c[q] + s[r] * s[q]);
        }
      }
    }
    const cg = v3.mul(f1, 1 / m);
    const Sc = S.slice();
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) Sc[r * 3 + q] -= m * cg[r] * cg[q];
    const tr = Sc[0] + Sc[4] + Sc[8];
    const I = [tr - Sc[0], -Sc[1], -Sc[2], -Sc[3], tr - Sc[4], -Sc[5], -Sc[6], -Sc[7], tr - Sc[8]];
    return { m: m, cg: cg, I: I };
  }

  /* Add a point mass at r to mass properties {m, cg, I} (inertia about the CG). */
  function addPoint(mp, mass, r) {
    const M = mp.m + mass, cg = v3.mul(v3.add(v3.mul(mp.cg, mp.m), v3.mul(r, mass)), 1 / M);
    const shift = (m, d) => { const d2 = v3.dot(d, d); return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => m * ((k % 4 === 0 ? d2 : 0) - d[Math.floor(k / 3)] * d[k % 3])); };
    const a = shift(mp.m, v3.sub(mp.cg, cg)), b = shift(mass, v3.sub(r, cg));
    return { m: M, cg: cg, I: mp.I.map((v, k) => v + a[k] + b[k]) };
  }

  /* ---------- union area by vertical slabs (exact for convex polygons) ---------- */
  function unionStats(polys) {
    const xs = [];
    for (const P of polys) for (const p of P) xs.push(p[0]);
    for (let i = 0; i < polys.length; i++) for (let j = i + 1; j < polys.length; j++) {
      const P = polys[i], Q = polys[j];
      for (let a = 0; a < P.length; a++) for (let b = 0; b < Q.length; b++) {
        const p = P[a], p2 = P[(a + 1) % P.length], q = Q[b], q2 = Q[(b + 1) % Q.length];
        const r = sub(p2, p), s = sub(q2, q), den = crs(r, s);
        if (Math.abs(den) < 1e-18) continue;
        const w = sub(q, p), t = crs(w, s) / den, u = crs(w, r) / den;
        if (t > 0 && t < 1 && u > 0 && u < 1) xs.push(p[0] + r[0] * t);
      }
    }
    xs.sort((a, b) => a - b);
    const ux = [];
    for (const x of xs) if (!ux.length || x - ux[ux.length - 1] > 1e-12) ux.push(x);
    const spans = (x) => { // intervals of each polygon at x
      const iv = [];
      for (const P of polys) {
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < P.length; i++) {
          const p = P[i], q = P[(i + 1) % P.length];
          if ((p[0] - x) * (q[0] - x) > 0) continue;
          if (Math.abs(q[0] - p[0]) < 1e-15) { lo = Math.min(lo, p[1], q[1]); hi = Math.max(hi, p[1], q[1]); continue; }
          const y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]);
          if (y < lo) lo = y; if (y > hi) hi = y;
        }
        if (hi > lo) iv.push([lo, hi]);
      }
      iv.sort((a, b) => a[0] - b[0]);
      let Ltot = 0, My = 0, Mx2 = 0, depth = 0, maxDepth = 0;
      // union length and first moment in y
      let cur = null;
      for (const v of iv) {
        if (cur && v[0] <= cur[1]) { if (v[1] > cur[1]) cur[1] = v[1]; } else { if (cur) { Ltot += cur[1] - cur[0]; My += (cur[1] * cur[1] - cur[0] * cur[0]) / 2; } cur = v.slice(); }
      }
      if (cur) { Ltot += cur[1] - cur[0]; My += (cur[1] * cur[1] - cur[0] * cur[0]) / 2; }
      // deepest overlap
      const ev = [];
      for (const v of iv) { ev.push([v[0], 1]); ev.push([v[1], -1]); }
      ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const e of ev) { depth += e[1]; if (depth > maxDepth) maxDepth = depth; }
      return { L: Ltot, My: My, maxDepth: maxDepth };
    };
    let A = 0, Mx = 0, My = 0, maxDepth = 0;
    for (let i = 0; i + 1 < ux.length; i++) {
      const x0 = ux[i], x1 = ux[i + 1], w = x1 - x0;
      if (w < 1e-12) continue;
      const xm = (x0 + x1) / 2;
      const s0 = spans(x0 + w * 1e-9), sm = spans(xm), s1 = spans(x1 - w * 1e-9);
      A += w * (s0.L + 4 * sm.L + s1.L) / 6;
      Mx += w * (x0 * s0.L + 4 * xm * sm.L + x1 * s1.L) / 6;
      My += w * (s0.My + 4 * sm.My + s1.My) / 6;
      if (sm.maxDepth > maxDepth) maxDepth = sm.maxDepth;
    }
    return { area: A, cx: A > 0 ? Mx / A : 0, cy: A > 0 ? My / A : 0, maxDepth: maxDepth };
  }

  /* ---------- panels ---------- */
  /*
    A panel is one rigid body (a flat stack of layers). Two bodies that meet at a pose
    fold within 5 degrees of flat or closed count as one panel. Geometry is in body axes.
  */
  function panelsOf(S, P3, toBody) {
    const K = S.lines.length;
    const bodies = new Map();
    P3.faces.forEach((F) => {
      const b = F.src.body;
      if (!bodies.has(b)) bodies.set(b, { key: b, faces: [], chain: F.src.chain });
      bodies.get(b).faces.push(F);
    });
    // union-find on bodies that meet at a nearly flat or nearly closed fold
    const keys = [...bodies.keys()], parent = new Map(keys.map((k) => [k, k]));
    const find = (k) => { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; };
    for (const key of keys) {
      const ch = bodies.get(key).chain;
      if (!ch.length) continue;
      const k = ch[ch.length - 1], ang = S.lines[k].fold.angle, plane = Math.min(ang, 180 - ang);
      if (plane < 5 && S.lines[k].fold.id.indexOf('trim') !== 0) { // a trim tab stays its own panel
        const parentKey = ch.slice(0, -1).map((i) => S.lines[i].fold.id).join('>') || 'root';
        if (parent.has(parentKey)) parent.set(find(key), find(parentKey));
      }
    }
    const groups = new Map();
    for (const key of keys) { const r = find(key); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(bodies.get(key)); }
    const out = [];
    for (const [root, list] of groups) {
      const faces = [];
      for (const b of list) for (const F of b.faces) faces.push(F);
      // plane normal: area-weighted, sign-aligned to the first face
      let nref = null, nsum = [0, 0, 0], csum = [0, 0, 0], asum = 0;
      const fb = faces.map((F) => F.V.map(toBody));
      fb.forEach((V) => {
        let nn = [0, 0, 0];
        for (let i = 1; i + 1 < V.length; i++) nn = v3.add(nn, v3.cross(v3.sub(V[i], V[0]), v3.sub(V[i + 1], V[0])));
        const a = v3.len(nn) / 2;
        if (a <= 0) return;
        let u = v3.mul(nn, 1 / (2 * a));
        if (!nref) nref = u; else if (v3.dot(u, nref) < 0) u = v3.mul(u, -1);
        nsum = v3.add(nsum, v3.mul(u, a));
        const c = V.reduce((s, p) => v3.add(s, p), [0, 0, 0]);
        csum = v3.add(csum, v3.mul(c, a / V.length)); asum += a;
      });
      let n = v3.norm(nsum);
      const vertical = Math.abs(n[0]) > Math.abs(n[2]);
      if (vertical ? n[0] < 0 : n[2] < 0) n = v3.mul(n, -1);
      const c0 = v3.mul(csum, 1 / asum);
      // in-plane axes: e1 = flow (body y) projected, e2 = n x e1
      let e1 = v3.sub([0, 1, 0], v3.mul(n, n[1]));
      if (v3.len(e1) < 1e-6) e1 = v3.sub([1, 0, 0], v3.mul(n, n[0]));
      e1 = v3.norm(e1);
      const e2 = v3.cross(n, e1);
      const polys = fb.map((V) => {
        const P2 = V.map((p) => { const q = v3.sub(p, c0); return [v3.dot(q, e1), v3.dot(q, e2)]; });
        return polyArea(P2) < 0 ? P2.reverse() : P2;
      });
      const U = unionStats(polys);
      let smin = Infinity, smax = -Infinity, cmin = Infinity, cmax = -Infinity;
      for (const P2 of polys) for (const p of P2) { if (p[1] < smin) smin = p[1]; if (p[1] > smax) smax = p[1]; if (p[0] < cmin) cmin = p[0]; if (p[0] > cmax) cmax = p[0]; }
      const span = smax - smin;
      const centroid = v3.add(c0, v3.add(v3.mul(e1, U.cx), v3.mul(e2, U.cy)));
      let paperArea = 0; for (const P2 of polys) paperArea += Math.abs(polyArea(P2));
      // angles
      const incidence = Math.atan2(e1[2], e1[1]) * 180 / Math.PI;
      let outb = e2;
      if (v3.dot(outb, [centroid[0], 0, 0]) < 0) outb = v3.mul(outb, -1);
      const dihedral = Math.asin(Math.max(-1, Math.min(1, outb[2]))) * 180 / Math.PI;
      const cant = vertical ? -Math.asin(Math.max(-1, Math.min(1, n[2]))) * 180 / Math.PI : 0;
      const names = list.map((b) => nameOfBody(b.key));
      const lastFold = list[0].key.split('>').pop();
      out.push({
        surf: { c0: c0, e1: e1, e2: e2, n: n, polys: polys, faces3: fb }, control: lastFold.indexOf('trim') === 0 ? lastFold : null,
        name: names.join(' + '), bodies: list.map((b) => b.key), vertical: vertical,
        area: U.area, paperArea: paperArea, layersAvg: U.area > 0 ? paperArea / U.area : 0, layersMax: U.maxDepth,
        centroid: centroid, normal: n, span: span, chordMean: span > 0 ? U.area / span : 0, chordMax: cmax - cmin,
        aspect: U.area > 0 ? span * span / U.area : 0, incidence: incidence, dihedral: dihedral, cant: cant
      });
    }
    out.sort((a, b) => (a.vertical === b.vertical ? a.centroid[0] - b.centroid[0] : (a.vertical ? -1 : 1)));
    return out;
  }
  const BODY_NAMES = { root: 'keel R', center: 'keel L', 'center>wingL': 'wing L', wingR: 'wing R', 'center>wingL>trimL': 'tab L', 'wingR>trimR': 'tab R' };
  function nameOfBody(key) { return BODY_NAMES[key] || key; }

  /* ---------- crease lines on the unfolded sheet ---------- */
  function creasesHome(faces, folds) {
    const kind = new Map(folds.map((f) => [f.id, f.kind]));
    const segs = new Map();
    for (const F of faces) {
      const N = F.H.length;
      for (let i = 0; i < N; i++) {
        const e = F.E[i];
        if (!kind.has(e.label)) continue;
        const a = F.H[i], b = F.H[(i + 1) % N];
        if (dist(a, b) < TOL.len) continue;
        // seen from the sheet's top face: a crease made where the paper faced down reads the other way
        const k = kind.get(e.label), seen = e.f0 ? (k === 'valley' ? 'mountain' : 'valley') : k;
        if (!segs.has(e.label)) segs.set(e.label, []);
        segs.get(e.label).push({ a: a, b: b, kind: seen });
      }
    }
    // merge duplicates (both sides of a crease list the same home segment)
    const out = [];
    for (const [label, list] of segs) {
      const kept = [];
      for (const s of list) {
        const dup = kept.some((k) => (dist(k.a, s.a) < 1e-7 && dist(k.b, s.b) < 1e-7) || (dist(k.a, s.b) < 1e-7 && dist(k.b, s.a) < 1e-7));
        if (!dup) kept.push(s);
      }
      for (const s of kept) out.push({ fold: label, a: s.a, b: s.b, kind: s.kind });
    }
    return out;
  }

  /* ---------- the solver ---------- */
  const P1CACHE = new Map();
  function cacheGet(k) { return P1CACHE.get(k); }
  function cachePut(k, v) { if (P1CACHE.size > 400) P1CACHE.clear(); P1CACHE.set(k, v); }

  function structuralCheck(folds) {
    const ids = new Set();
    for (const f of folds) {
      if (ids.has(f.id)) return 'fold id ' + f.id + ' appears twice';
      ids.add(f.id);
      if (f.mode === 'part') { // a part sits on the spine: anchorA.t runs from the nose tip (0) to the tail (1)
        if (!(f.mass > 0) || !f.anchorA || !Number.isFinite(f.anchorA.t) || f.anchorA.t < 0 || f.anchorA.t > 1) return f.id + ': a part needs a mass and a place on the spine';
        continue;
      }
      if (!f.anchorA || !f.anchorB) return f.id + ': missing anchors';
      for (const v of [f.anchorA.t, f.anchorB.t, f.angle]) if (!Number.isFinite(v)) return f.id + ': a parameter is not a number';
      if (f.anchorA.t < 0 || f.anchorA.t > 1 || f.anchorB.t < 0 || f.anchorB.t > 1) return f.id + ': an anchor is off its edge';
      if (f.mode === 'pose' && (f.angle < 0 || f.angle > 180)) return f.id + ': angle out of range';
    }
    let lastFlat = -Infinity, firstPose = Infinity;
    for (const f of folds) { if (f.mode === 'flat') lastFlat = Math.max(lastFlat, f.order); else if (f.mode === 'pose') firstPose = Math.min(firstPose, f.order); }
    if (lastFlat >= firstPose) return 'a flat fold comes after a pose fold';
    const c = folds.find((f) => f.id === 'center');
    if (!c || c.mode !== 'pose') return 'the fold list needs a pose fold with id center';
    return null;
  }

  /*
    solve(list, {light}) -> result.
    light: validity only (phase 1, phase 2 structure). Full adds pose, mass, panels.
  */
  function solve(list, opts) {
    const t0 = nowMs();
    opts = opts || {};
    const folds = normalize(list);
    const bad = structuralCheck(folds);
    if (bad) return { ok: false, err: bad, fold: null };
    const flat = folds.filter((f) => f.mode === 'flat');
    const poseF = folds.filter((f) => f.mode === 'pose').sort((a, b) => a.order - b.order);
    const orders = [...new Set(flat.map((f) => f.order))].sort((a, b) => a - b);
    let faces = [sheetFace(PHYSICS.paper)];
    let key = 'sheet:' + PHYSICS.paper.width + 'x' + PHYSICS.paper.height;
    const steps = [];
    for (const ord of orders) {
      const group = flat.filter((f) => f.order === ord);
      key += '|' + JSON.stringify(group.map((f) => [f.id, f.kind, f.anchorA, f.anchorB]));
      const hit = cacheGet(key);
      if (hit) {
        if (hit.err) return { ok: false, err: hit.err, fold: hit.fold };
        steps.push(hit.step); faces = hit.faces; continue;
      }
      const labels = [];
      for (const f of group) labels.push(f.anchorA.edge, f.anchorB.edge);
      const chains = outlineChains(faces, labels);
      const lines = [];
      let fail = null;
      for (const f of group) {
        const a = resolveAnchor(f.anchorA, chains), b = resolveAnchor(f.anchorB, chains);
        if (a.err || b.err) { fail = { err: f.id + ': ' + (a.err || b.err), fold: f.id }; break; }
        const why = singleChord(faces, a.p, b.p);
        if (why) { fail = { err: f.id + ': ' + why, fold: f.id }; break; }
        lines.push({ fold: f, A: a.p, B: b.p });
      }
      if (!fail) {
        const before = faces;
        let interacting = false;
        for (const l of lines) {
          const r = applyFlatFold(faces, l.fold, l.A, l.B, 'o' + ord + ':' + l.fold.id);
          if (r.err) { fail = { err: l.fold.id + ': ' + r.err, fold: l.fold.id }; break; }
          for (const h of r.hits) if (h.indexOf('o' + ord + ':') === 0) interacting = true;
          for (const h of r.over) if (h.indexOf('o' + ord + ':') === 0) interacting = true;
          faces = r.faces;
        }
        if (!fail) {
          // interacting: a later fold of this order also folds paper that an earlier one moved, so order matters
          const step = { order: ord, mode: 'flat', folds: group.map((f) => f.id), interacting: interacting, lines: lines.map((l) => ({ id: l.fold.id, kind: l.fold.kind, A: l.A, B: l.B })), before: before };
          cachePut(key, { faces: faces, step: step });
          steps.push(step);
          continue;
        }
      }
      cachePut(key, fail);
      return { ok: false, err: fail.err, fold: fail.fold };
    }
    const flatFaces = faces;
    const S = poseStructure(flatFaces, poseF);
    if (S.err) return { ok: false, err: S.err, fold: S.fold };
    for (const o of [...new Set(poseF.map((f) => f.order))].sort((a, b) => a - b)) {
      steps.push({ order: o, mode: 'pose', folds: poseF.filter((f) => f.order === o).map((f) => f.id) });
    }
    const res = { ok: true, folds: folds, flatFaces: flatFaces, S: S, steps: steps, solveMs: 0 };
    if (opts.light) { res.solveMs = nowMs() - t0; return res; }
    analyze(res);
    for (const v of numbersOf(res)) if (!Number.isFinite(v)) return { ok: false, err: 'a result is not a number', fold: null };
    res.solveMs = nowMs() - t0;
    return res;
  }

  function analyze(res) {
    const S = res.S;
    const P3 = pose(S, null);
    const mpPaper = massProps(P3.faces);
    // parts (the paperclip) clamp the spine: a point mass on the center crease, from the nose tip (t 0) to the tail (t 1)
    const cl = S.lines[S.centerIndex], sA = [cl.A[0], cl.A[1], cl.h], sB = [cl.B[0], cl.B[1], cl.h];
    let mp = mpPaper;
    const parts = [];
    for (const f of res.folds) if (f.mode === 'part') { const r = v3.add(sA, v3.mul(v3.sub(sB, sA), f.anchorA.t)); mp = addPoint(mp, f.mass, r); parts.push({ id: f.id, flat: r, mass: f.mass }); }
    const fr = P3.frame;
    const B = [fr.x, fr.y, fr.z];
    const toBody = (p) => { const q = v3.sub(p, mp.cg); return [v3.dot(q, B[0]), v3.dot(q, B[1]), v3.dot(q, B[2])]; };
    // inertia into body axes: Ib = Bm I Bm^T with rows of Bm = body axes
    const Bm = [B[0][0], B[0][1], B[0][2], B[1][0], B[1][1], B[1][2], B[2][0], B[2][1], B[2][2]];
    const Ib = m3.mul(m3.mul(Bm, mp.I), m3.tr(Bm));
    const nose = toBody(P3.nose);
    const c = S.lines[S.centerIndex];
    const tail = toBody([c.B[0], c.B[1], c.h]);
    const panels = panelsOf(S, P3, toBody);
    // hinge of each pose fold in body axes; turning the child by +d about axisInc opens the fold angle by d
    const hinges = {};
    S.lines.forEach((l, k) => {
      const f = S.faces.find((x) => x.chain.length && x.chain[x.chain.length - 1] === k);
      if (!f) return;
      let T = xf.id();
      for (const j of f.chain.slice(0, -1)) T = xf.compose(T, P3.rot[j]);
      const ax = m3.vec(T.R, l.axis), axb = v3.norm([v3.dot(ax, B[0]), v3.dot(ax, B[1]), v3.dot(ax, B[2])]);
      hinges[l.fold.id] = { A: toBody(xf.apply(T, [l.A[0], l.A[1], l.h])), B: toBody(xf.apply(T, [l.B[0], l.B[1], l.h])), axisInc: v3.mul(axb, l.sign), angle: l.fold.angle };
    });
    res.hinges = hinges;
    res.pose = P3;
    res.mass = { m: mp.m, cgFlat: mp.cg, Ib: Ib, noseBody: nose, tailBody: tail, toBody: toBody, paper: mpPaper };
    res.parts = parts.map((q) => ({ id: q.id, mass: q.mass, body: toBody(q.flat) }));
    res.panels = panels;
    res.sym = symmetryOf(res);
    res.creases = creasesHome(S.faces, res.folds);
  }

  function symmetryOf(res) {
    const P = res.panels, out = { cgOffset: 0, pairs: [], Ixy: res.mass.Ib[1], Iyz: res.mass.Ib[5], Ixz: res.mass.Ib[2] };
    // the CG sits at the body origin; the offset that matters is from the spine plane
    const nose = res.mass.noseBody;
    out.cgOffset = -nose[0];
    const used = new Set();
    for (let i = 0; i < P.length; i++) {
      if (used.has(i) || P[i].vertical || P[i].centroid[0] >= 0) continue;
      let best = -1, bd = Infinity;
      for (let j = 0; j < P.length; j++) {
        if (j === i || used.has(j) || P[j].vertical || P[j].centroid[0] <= 0) continue;
        const m = [-P[j].centroid[0], P[j].centroid[1], P[j].centroid[2]], dd = v3.len(v3.sub(m, P[i].centroid));
        if (dd < bd) { bd = dd; best = j; }
      }
      if (best >= 0) {
        used.add(i); used.add(best);
        const L = P[i], R = P[best];
        out.pairs.push({ left: L.name, right: R.name, areaRatio: L.area / R.area, dDihedral: L.dihedral - R.dihedral, dIncidence: L.incidence - R.incidence });
      }
    }
    return out;
  }

  function numbersOf(res) {
    const a = [res.mass.m, ...res.mass.cgFlat, ...res.mass.Ib];
    for (const p of res.panels) a.push(p.area, p.span, p.incidence, p.dihedral, ...p.centroid);
    return a;
  }

  function nowMs() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }

  /* ---------- clamp: an illegal drag stops at the last legal value ---------- */
  function isLegal(list) { return solve(list, { light: true }).ok; }
  function clampParam(list, id, param, target, opts) {
    const rng = paramRange(normalize(list), id, param);
    target = Math.min(rng[1], Math.max(rng[0], target));
    const start = getParam(list, id, param);
    if (!isLegal(list)) return { list: normalize(list), value: start, clamped: true, err: 'the starting fold list is not legal' };
    const step = (opts && opts.step) || (param === 'angle' ? 3 : 0.02);
    const iters = (opts && opts.iters) || 14;
    let last = start, lastList = normalize(list);
    const n = Math.max(1, Math.ceil(Math.abs(target - start) / step));
    for (let i = 1; i <= n; i++) {
      const v = start + (target - start) * i / n;
      const Lv = withParam(list, id, param, v);
      if (isLegal(Lv)) { last = v; lastList = Lv; continue; }
      let a = last, b = v;
      for (let k = 0; k < iters; k++) {
        const m = (a + b) / 2, Lm = withParam(list, id, param, m);
        if (isLegal(Lm)) { a = m; lastList = Lm; } else b = m;
      }
      return { list: lastList, value: a, clamped: true };
    }
    return { list: lastList, value: last, clamped: false };
  }

  /*
    Turn one fold line by dth (radians, counterclockwise on the sheet) about its middle. Its anchors
    slide along their own edges to where the turned line crosses them. The clamp stops an illegal turn
    at the last legal place. The folds of a mirror pair must be unlinked first.
  */
  function turnFold(list, id, dth) {
    const L0 = normalize(list), f = byId(L0, id);
    if (!f || f.mode === 'part' || !dth) return { list: L0 };
    const r = solve(L0, { light: true });
    if (!r.ok) return { list: L0 };
    let A = null, B = null, faces = null;
    if (f.mode === 'flat') { for (const st of r.steps) if (st.mode === 'flat') for (const l of st.lines) if (l.id === id) { A = l.A; B = l.B; faces = st.before; } }
    else { const l = r.S.lines.find((x) => x.fold.id === id); if (l) { A = l.A; B = l.B; faces = r.flatFaces; } }
    if (!A) return { list: L0 };
    const Mid = lerp(A, B, 0.5), c = Math.cos(dth), s = Math.sin(dth);
    const rot = (p) => { const v = sub(p, Mid); return [Mid[0] + v[0] * c - v[1] * s, Mid[1] + v[0] * s + v[1] * c]; };
    const A1 = rot(A), d = sub(rot(B), A1);
    const tFor = (anchor) => {
      if (isAxis(anchor.edge)) {
        const y = anchor.edge === 'axisTop' ? PHYSICS.paper.height / 2 : -PHYSICS.paper.height / 2;
        if (Math.abs(d[1]) < 1e-12) return null;
        return 0.5 + (A1[0] + d[0] * (y - A1[1]) / d[1]) / PHYSICS.paper.width;
      }
      const ch = outlineChains(faces, [anchor.edge]).get(anchor.edge);
      if (!ch || ch.length !== 1) return null;
      const e = sub(ch[0].b, ch[0].a), den = crs(e, d);
      if (Math.abs(den) < 1e-15) return null;
      return crs(sub(A1, ch[0].a), d) / den;
    };
    const ta = tFor(f.anchorA), tb = tFor(f.anchorB);
    let L = L0;
    if (ta !== null) L = clampParam(L, id, 'a', Math.min(1, Math.max(0, ta))).list;
    if (tb !== null) L = clampParam(L, id, 'b', Math.min(1, Math.max(0, tb))).list;
    return { list: L };
  }

  /* ---------- the reference dart (spec A2.3), built from its folding intent ---------- */
  const DART_INTENT = {
    keelTail: 'classic', // the classic fold: each wing edge folds onto the spine, so the keel grows from 0 at the nose to 59 mm at the tail
    keelDepth: 0.025,    // m, used only with keelTail 0 (the parallel fold of spec A2.3, unstable in yaw)
    centerAngle: 172,    // deg, keel halves 8 degrees apart
    wingAngle: 84,       // deg, wing fold
    trimTip: 0.010,      // m, trim tab depth at the wing tip
    trimRoot: 0.035,     // m, trim tab ends at least this far from the center, and 8 mm outboard of the keel
    trimAngle: 5.6,     // deg, the trim tab angle of the best stable glide in the flight model, with the clip
    clipMass: 0.00045,  // kg, a small paperclip
    clipT: 0.25         // place on the spine (0 nose tip, 1 tail): the best glide that keeps the 5% margin
  };
  function buildDart(intent) {
    const I = Object.assign({}, DART_INTENT, intent || {});
    const W = PHYSICS.paper.width, H = PHYSICS.paper.height, hw = W / 2, hh = H / 2;
    const y1 = hh - hw;                               // nose fold 1 meets the side edge
    const y2 = hh - hw / Math.tan(Math.PI / 8);       // nose fold 2 meets the side edge
    const KT = I.keelTail === 'classic' ? H * Math.tan(Math.PI / 16) : (I.keelTail || 0); // wing edge onto the spine: half of 22.5 deg
    const f = (id, order, mode, kind, angle, A, B) => ({ id: id, order: order, mode: mode, kind: kind, angle: angle, sharpness: 1, mirrorOf: null, linked: false, anchorA: A, anchorB: B });
    const m = (id, of, order) => ({ id: id, order: order, mirrorOf: of, linked: true, mode: 'flat', kind: 'valley', angle: 180, sharpness: 1, anchorA: null, anchorB: null });
    const list = [
      f('noseL1', 1, 'flat', 'valley', 180, { edge: 'top', t: 0.5 }, { edge: 'left', t: hw / H }),
      m('noseR1', 'noseL1', 1),
      f('noseL2', 2, 'flat', 'valley', 180, { edge: 'noseL1', t: 0 }, { edge: 'left', t: (y1 - y2) / (y1 + hh) }),
      m('noseR2', 'noseL2', 2),
      f('center', 3, 'pose', 'valley', I.centerAngle, { edge: 'axisTop', t: 0.5 }, { edge: 'axisBottom', t: 0.5 }),
      // keelTail: the wing fold runs from the nose tip to the trailing edge, so the keel grows from 0 to keelTail
      f('wingL', 4, 'pose', 'mountain', I.wingAngle, KT ? { edge: 'noseL2', t: 0 } : { edge: 'noseL2', t: I.keelDepth / hw }, { edge: 'bottom', t: (hw - (KT || I.keelDepth)) / W }),
      m('wingR', 'wingL', 4),
      f('trimL', 5, 'pose', 'valley', I.trimAngle, { edge: 'left', t: (y2 - (-hh + I.trimTip)) / (y2 + hh) }, { edge: 'bottom', t: (hw - Math.max(I.trimRoot, KT + 0.008)) / W }),
      m('trimR', 'trimL', 5),
      { id: 'clip', order: 6, mode: 'part', kind: 'clip', angle: 0, sharpness: 1, mirrorOf: null, linked: false, mass: I.clipMass, anchorA: { edge: 'spine', t: I.clipT }, anchorB: { edge: 'spine', t: I.clipT } }
    ];
    return normalize(list);
  }

  const FOLD_NAMES = {
    noseL1: 'Nose fold 1, left', noseR1: 'Nose fold 1, right', noseL2: 'Nose fold 2, left', noseR2: 'Nose fold 2, right',
    center: 'Center crease', wingL: 'Wing fold, left', wingR: 'Wing fold, right', trimL: 'Tail trim, left', trimR: 'Tail trim, right', clip: 'Paperclip'
  };
  const STEP_NAMES = { 1: 'Nose folds, first pair', 2: 'Nose folds, second pair', 3: 'Center crease', 4: 'Wing folds', 5: 'Tail trims' };

  /* ---------- animation helpers for the fold scrubber ---------- */
  /* Geometry of a flat step at fraction f (0..1): moving pieces turn about their lines. */
  function flatStepFrame(step, f) {
    if (!step._split) {
      let faces = step.before.map((x) => Object.assign({}, x));
      const parts = step.lines.map(() => []);
      const t = PHYSICS.paper.thickness;
      step.lines.forEach((l, li) => {
        const d0 = sub(l.B, l.A), L = len(d0), d = mul(d0, 1 / L), n = [-d[1], d[0]];
        const lineU = (p) => dot(sub(p, l.A), d0) / (L * L);
        const r = dot(sub(R0, l.A), n);
        const next = [];
        for (const F of faces) {
          if (F._mover !== undefined) { next.push(F); continue; }
          const pr = splitFace(F, l.A, n, lineU, l.id);
          const keep = r > 0 ? pr[0] : pr[1], move = r > 0 ? pr[1] : pr[0];
          if (keep) next.push(keep);
          if (move) { const mv = Object.assign({}, move, { _mover: li }); next.push(mv); parts[li].push(mv); }
        }
        faces = next;
        l._n = n; l._r = r;
      });
      step.lines.forEach((l, li) => {
        let fTop = -Infinity, mTop = -Infinity, fBot = Infinity, mBot = Infinity;
        for (const F of faces) {
          const z = F.layer * t;
          if (F._mover === li) { mTop = Math.max(mTop, z); mBot = Math.min(mBot, z); } else if (F._mover === undefined) { fTop = Math.max(fTop, z); fBot = Math.min(fBot, z); }
        }
        const valley = l.kind !== 'mountain';
        l._h = valley ? (fTop + mTop + t) / 2 : (fBot + mBot - t) / 2;
        const nm = mul(l._n, l._r > 0 ? -1 : 1);
        l._axis = [nm[1], -nm[0], 0];
        l._sign = valley ? 1 : -1;
      });
      step._split = faces;
    }
    const t = PHYSICS.paper.thickness;
    const rots = step.lines.map((l) => xf.about(l._axis, l._sign * Math.PI * f, [l.A[0], l.A[1], l._h]));
    return step._split.map((F) => {
      const T = F._mover !== undefined ? rots[F._mover] : null;
      const V = F.P.map((p) => { const q = [p[0], p[1], F.layer * t]; return T ? xf.apply(T, q) : q; });
      return { src: F, V: V };
    });
  }

  /* Scrubber frame: s runs from 0 (flat sheet) to steps.length (finished dart). */
  function frameAt(res, s) {
    const steps = res.steps, n = steps.length;
    s = Math.max(0, Math.min(n, s));
    const k = Math.min(n - 1, Math.floor(s)), f = s >= n ? 1 : s - k;
    const st = steps[k];
    let faces, frame, nose = null, active = new Set(), done = new Set();
    for (let i = 0; i < k; i++) for (const id of steps[i].folds) done.add(id);
    for (const id of st.folds) { if (f > 0) active.add(id); }
    if (st.mode === 'flat') {
      faces = flatStepFrame(st, f);
      frame = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
    } else {
      const ang = {};
      for (const l of res.S.lines) {
        const o = l.fold.order;
        ang[l.fold.id] = o < st.order ? l.fold.angle : (o === st.order ? l.fold.angle * f : 0);
      }
      const P3 = pose(res.S, ang);
      faces = P3.faces; frame = P3.frame; nose = P3.nose;
    }
    const mp = massProps(faces);
    if (s >= n) for (const id of st.folds) done.add(id);
    return { faces: faces, frame: frame, cg: mp.cg, nose: nose, step: k, f: f, active: active, done: done };
  }

  /* ======================= FOLD TEST SUITE (spec B3, A12) ======================= */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  /* Independent layer count: unfold a point back through the flat folds. */
  function oracleLayers(P, flatLines, k) {
    if (k < 0) {
      const w = PHYSICS.paper.width / 2, h = PHYSICS.paper.height / 2;
      if (Math.abs(Math.abs(P[0]) - w) < 1e-6 || Math.abs(Math.abs(P[1]) - h) < 1e-6) return NaN;
      return (Math.abs(P[0]) < w && Math.abs(P[1]) < h) ? 1 : 0;
    }
    const l = flatLines[k];
    const d0 = sub(l.B, l.A), L = len(d0), d = mul(d0, 1 / L), n = [-d[1], d[0]];
    const s = dot(sub(P, l.A), n), r = dot(sub(R0, l.A), n);
    if (Math.abs(s) < 1e-6) return NaN;
    if ((s > 0) !== (r > 0)) return 0; // nothing stays or lands on the moving side
    const v = sub(P, l.A), kk = 2 * dot(v, d), Pr = [l.A[0] + kk * d[0] - v[0], l.A[1] + kk * d[1] - v[1]];
    const a = oracleLayers(P, flatLines, k - 1), b = oracleLayers(Pr, flatLines, k - 1);
    return a + b;
  }
  function solverLayers(faces, P) {
    let c = 0;
    for (const F of faces) {
      // skip points too close to any edge of F
      let near = false;
      for (let i = 0, n = F.P.length; i < n; i++) {
        const a = F.P[i], b = F.P[(i + 1) % n], e = sub(b, a), L = len(e);
        if (L > 0 && Math.abs(crs(e, sub(P, a))) / L < 1e-6 && dot(sub(P, a), e) > -1e-6 && dot(sub(P, b), e) < 1e-6) { near = true; break; }
      }
      if (near) return NaN;
      if (pointIn(F.P, P, 0)) c++;
    }
    return c;
  }
  function flatLinesOf(res) {
    const out = [];
    for (const st of res.steps) if (st.mode === 'flat') for (const l of st.lines) out.push(l);
    return out;
  }
  function layerCheck(res, samples, rand) {
    const lines = flatLinesOf(res), w = PHYSICS.paper.width / 2, h = PHYSICS.paper.height / 2;
    let checked = 0, bad = 0, first = null;
    for (let i = 0; i < samples; i++) {
      const P = [(rand() * 2 - 1) * w * 1.05, (rand() * 2 - 1) * h * 1.05];
      const o = oracleLayers(P, lines, lines.length - 1), s = solverLayers(res.flatFaces, P);
      if (!Number.isFinite(o) || !Number.isFinite(s)) continue;
      checked++;
      if (o !== s) { bad++; if (!first) first = { P: P, oracle: o, solver: s }; }
    }
    return { checked: checked, bad: bad, first: first };
  }
  function areaConserved(res) {
    let a = 0; for (const F of res.S.faces) a += polyArea(F.P);
    return Math.abs(a - PHYSICS.paper.width * PHYSICS.paper.height);
  }
  function isometryCheck(faces) { // flat = M home + t holds for every vertex
    let worst = 0;
    for (const F of faces) {
      const M = F.M;
      F.H.forEach((h, i) => { const p = [M[0] * h[0] + M[1] * h[1] + M[4], M[2] * h[0] + M[3] * h[1] + M[5]]; worst = Math.max(worst, dist(p, F.P[i])); });
    }
    return worst;
  }
  /* Paper adjacency: faces whose home polygons share an edge stay joined after posing. */
  function hingeContinuity(res) {
    const faces = res.pose.faces, t = PHYSICS.paper.thickness;
    let maxLayer = 0; for (const F of faces) maxLayer = Math.max(maxLayer, Math.abs(F.src.layer));
    const tol = 2 * (maxLayer + 2) * t + 1e-9;
    let worst = 0, links = 0;
    const toFlat = (F, h) => { const M = F.src.M; return [M[0] * h[0] + M[1] * h[1] + M[4], M[2] * h[0] + M[3] * h[1] + M[5]]; };
    for (let i = 0; i < faces.length; i++) for (let j = i + 1; j < faces.length; j++) {
      const A = faces[i], B = faces[j];
      for (let a = 0; a < A.src.H.length; a++) {
        const la = A.src.E[a].label;
        if (la === 'top' || la === 'bottom' || la === 'left' || la === 'right') continue;
        const ha = A.src.H[a], hb = A.src.H[(a + 1) % A.src.H.length], e = sub(hb, ha), L = len(e);
        if (L < TOL.len) continue;
        for (let b = 0; b < B.src.H.length; b++) {
          if (B.src.E[b].label !== la) continue;
          const hc = B.src.H[b], hd = B.src.H[(b + 1) % B.src.H.length];
          if (Math.abs(crs(e, sub(hc, ha))) / L > 1e-7 || Math.abs(crs(e, sub(hd, ha))) / L > 1e-7) continue;
          const tc = dot(sub(hc, ha), e) / (L * L), td = dot(sub(hd, ha), e) / (L * L);
          const lo = Math.max(0, Math.min(tc, td)), hi = Math.min(1, Math.max(tc, td));
          if ((hi - lo) * L < TOL.len) continue;
          links++;
          for (const tt of [lo, hi]) {
            const hp = lerp(ha, hb, tt);
            const pA = xf.apply(A.T, [...toFlat(A, hp), A.src.layer * t]);
            const pB = xf.apply(B.T, [...toFlat(B, hp), B.src.layer * t]);
            worst = Math.max(worst, v3.len(v3.sub(pA, pB)));
          }
        }
      }
    }
    return { links: links, worst: worst, tol: tol };
  }
  /* Mass properties by a fine grid over the unfolded sheet, mapped through each face. */
  function gridMass(res, nx, ny) {
    const w = PHYSICS.paper.width, h = PHYSICS.paper.height, sigma = PHYSICS.paper.arealDensity;
    const faces = res.pose.faces, t = PHYSICS.paper.thickness, dm = sigma * (w / nx) * (h / ny);
    let m = 0; const s1 = [0, 0, 0], S = new Array(9).fill(0);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const hp = [-w / 2 + (i + 0.5) * w / nx, -h / 2 + (j + 0.5) * h / ny];
      let F = null;
      for (const G of faces) { if (pointIn(homeCCW(G.src), hp, -1e-12)) { F = G; break; } }
      if (!F) continue;
      const M = F.src.M, fp = [M[0] * hp[0] + M[1] * hp[1] + M[4], M[2] * hp[0] + M[3] * hp[1] + M[5]];
      const p = xf.apply(F.T, [fp[0], fp[1], F.src.layer * t]);
      m += dm; for (let k = 0; k < 3; k++) s1[k] += dm * p[k];
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) S[r * 3 + q] += dm * p[r] * p[q];
    }
    const cg = v3.mul(s1, 1 / m);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) S[r * 3 + q] -= m * cg[r] * cg[q];
    const tr = S[0] + S[4] + S[8];
    return { m: m, cg: cg, I: [tr - S[0], -S[1], -S[2], -S[3], tr - S[4], -S[5], -S[6], -S[7], tr - S[8]] };
  }
  function homeCCW(F) { // home polygons of flipped faces are clockwise
    if (!F._hccw) F._hccw = polyArea(F.H) < 0 ? F.H.slice().reverse() : F.H;
    return F._hccw;
  }

  function finite(res) { try { return numbersOf(res).every(Number.isFinite); } catch (e) { return false; } }

  /*
    runTests(opts, onProgress) -> report. Every test returns {name, pass, detail}.
    opts.drags: number of random drags (spec: 10,000).
  */
  function runTests(opts, onProgress) {
    opts = opts || {};
    const drags = opts.drags === undefined ? 10000 : opts.drags;
    const rand = rng(opts.seed || 12345);
    const out = [], timing = [];
    const push = (name, pass, detail) => { out.push({ name: name, pass: !!pass, detail: detail }); };
    const dart = buildDart();
    const R = solve(dart);
    push('Dart solves', R.ok, R.ok ? 'valid' : R.err);
    if (!R.ok) return { results: out, timing: timing };

    // 1. Dart outline after the flat folds
    const w = PHYSICS.paper.width / 2, h = PHYSICS.paper.height / 2, y2 = h - w / Math.tan(Math.PI / 8);
    const expect = [[0, h], [-w, y2], [-w, -h], [w, -h], [w, y2]];
    const ch = outlineChains(R.flatFaces, ['noseL2', 'noseR2', 'left', 'right', 'bottom']);
    const pts = [];
    for (const [, list] of ch) for (const c of list) pts.push(c.a, c.b);
    let worst = 0; for (const e of expect) { let b = Infinity; for (const p of pts) b = Math.min(b, dist(p, e)); worst = Math.max(worst, b); }
    const counts = [...ch.values()].map((l) => l.length);
    push('Dart outline matches the known arrow shape', worst < 1e-9 && counts.every((c) => c === 1), 'worst corner error ' + (worst * 1000).toExponential(2) + ' mm, chains ' + counts.join('/'));

    // 2. Dart layer counts against the independent unfolding oracle
    const lc = layerCheck(R, 4000, rand);
    push('Dart layer counts match the unfolding oracle', lc.bad === 0 && lc.checked > 3000, lc.checked + ' points, ' + lc.bad + ' wrong' + (lc.first ? ', first at ' + lc.first.P.map((v) => (v * 1000).toFixed(1)).join(',') + ' mm' : ''));
    const noseP = [-0.006, 0.128];
    push('Dart nose holds 4 layers on each side', solverLayers(R.flatFaces, noseP) === 4 && solverLayers(R.flatFaces, [0.006, 0.128]) === 4, 'left ' + solverLayers(R.flatFaces, noseP) + ', right ' + solverLayers(R.flatFaces, [0.006, 0.128]));

    // 3. Paper is conserved, transforms are isometries
    push('Paper area is conserved', areaConserved(R) < 1e-12, 'error ' + areaConserved(R).toExponential(2) + ' m^2');
    push('Face transforms stay rigid', isometryCheck(R.S.faces) < 1e-12, 'worst ' + isometryCheck(R.S.faces).toExponential(2) + ' m');

    // 4. Mass and posing
    const sheetMass = PHYSICS.paper.arealDensity * PHYSICS.paper.width * PHYSICS.paper.height;
    const partMass = R.folds.filter((f) => f.mode === 'part').reduce((s, f) => s + f.mass, 0);
    push('Weight equals one sheet plus its parts', Math.abs(R.mass.paper.m - sheetMass) < 1e-12 && Math.abs(R.mass.m - sheetMass - partMass) < 1e-12, (R.mass.paper.m * 1000).toFixed(4) + ' g of paper, ' + (partMass * 1000).toFixed(2) + ' g of parts');
    const hc = hingeContinuity(R);
    push('Posed paper stays joined at every crease', hc.worst <= hc.tol, hc.links + ' joins, worst gap ' + (hc.worst * 1000).toFixed(3) + ' mm (limit ' + (hc.tol * 1000).toFixed(2) + ' mm)');
    const gm = gridMass(R, 210, 297), pp = R.mass.paper;
    const Iref = Math.max(...[0, 4, 8].map((i) => Math.abs(pp.I[i])));
    let worstI = 0; for (let i = 0; i < 9; i++) worstI = Math.max(worstI, Math.abs(gm.I[i] - pp.I[i]) / Iref);
    const cgErr = v3.len(v3.sub(gm.cg, pp.cg));
    push('Mass properties match a fine grid of the sheet', Math.abs(gm.m - pp.m) / pp.m < 1e-9 && cgErr < 2e-4 && worstI < 3e-3, '1 mm grid: weight gap ' + (Math.abs(gm.m - pp.m) / pp.m).toExponential(1) + ', CG gap ' + (cgErr * 1000).toFixed(3) + ' mm, inertia gap ' + (worstI * 100).toFixed(3) + ' %');

    // 5. Pose invariant: two panels joined by a fold meet at the fold angle, whatever the hinge direction
    const P = R.panels, wingL = P.find((p) => p.name === 'wing L'), wingR = P.find((p) => p.name === 'wing R');
    const keelL = P.find((p) => p.name === 'keel L'), keelR = P.find((p) => p.name === 'keel R');
    const between = (a, b) => Math.acos(Math.min(1, Math.abs(v3.dot(a.normal, b.normal)))) * 180 / Math.PI, want = (deg) => Math.min(deg, 180 - deg);
    const okP = wingL && wingR && keelL && keelR && Math.abs(between(wingL, keelL) - want(DART_INTENT.wingAngle)) < 1e-6 && Math.abs(between(wingR, keelR) - want(DART_INTENT.wingAngle)) < 1e-6 &&
      Math.abs(between(keelL, keelR) - want(DART_INTENT.centerAngle)) < 1e-6;
    push('Dart poses with each fold at its fold angle', okP, wingL ? 'wing to keel ' + between(wingL, keelL).toFixed(4) + ' deg (fold ' + DART_INTENT.wingAngle + '), keel halves ' + between(keelL, keelR).toFixed(4) + ' deg apart' : 'panels missing');
    push('Dart is symmetric', Math.abs(R.sym.cgOffset) < 1e-12 && Math.abs(R.mass.Ib[1]) < 1e-15 && Math.abs(R.mass.Ib[2]) < 1e-15 && R.sym.pairs.every((q) => Math.abs(q.areaRatio - 1) < 1e-9 && Math.abs(q.dDihedral) < 1e-9),
      'CG off center ' + (R.sym.cgOffset * 1000).toExponential(2) + ' mm, roll and yaw products ' + Math.max(Math.abs(R.mass.Ib[1]), Math.abs(R.mass.Ib[2])).toExponential(1) + ' kg m^2');

    // 6. Mirrored edits give mirrored planes
    let mirrorBad = 0, mirrorRuns = 0, mirrorWorst = 0, mirrorSkip = 0;
    for (let i = 0; i < 90; i++) {
      let L = dart;
      for (let j = 0; j < 4; j++) {
        const id = ['noseL1', 'noseL2', 'wingL', 'trimL', 'wingR', 'noseR2'][Math.floor(rand() * 6)];
        const prm = ['a', 'b', 'angle'][Math.floor(rand() * 3)];
        if (prm === 'angle' && byId(L, id).mode !== 'pose') continue;
        const cur = getParam(L, id, prm), span = prm === 'angle' ? 20 : 0.08;
        L = clampParam(L, id, prm, cur + (rand() * 2 - 1) * span).list;
      }
      const r = solve(L);
      if (!r.ok) { mirrorBad++; continue; }
      if (r.steps.some((s) => s.interacting)) { mirrorSkip++; continue; }
      mirrorRuns++;
      const e = Math.max(Math.abs(r.sym.cgOffset), ...r.sym.pairs.map((q) => Math.max(Math.abs(q.areaRatio - 1), Math.abs(q.dDihedral) * 1e-3)));
      const pr = Math.max(Math.abs(r.mass.Ib[1]), Math.abs(r.mass.Ib[2])) / Math.abs(r.mass.Ib[4]);
      mirrorWorst = Math.max(mirrorWorst, e, pr);
      if (e > 1e-9 || pr > 1e-9) mirrorBad++;
    }
    push('Mirrored fold lists give mirrored planes', mirrorBad === 0 && mirrorRuns >= 25, mirrorRuns + ' symmetric edits, worst asymmetry ' + mirrorWorst.toExponential(2) + '. Skipped ' + mirrorSkip + ' where a left fold and its right twin touch the same paper, so the fold order sets which one lies on top');

    // 7. Moving an early fold carries later folds along
    let carryBad = 0, carryRuns = 0, carryMoved = 0;
    const d2 = R.steps[1].lines.find((l) => l.id === 'noseL2');
    for (let i = 0; i < 30; i++) {
      const prm = rand() < 0.5 ? 'a' : 'b';
      const L = clampParam(dart, 'noseL1', prm, getParam(dart, 'noseL1', prm) + (rand() * 2 - 1) * 0.1).list;
      const r = solve(L);
      if (!r.ok) { carryBad++; continue; }
      carryRuns++;
      const s2 = r.steps[1].lines.find((l) => l.id === 'noseL2');
      const fn = byId(r.folds, 'noseL2');
      const chains = outlineChains(r.steps[1].before, [fn.anchorA.edge, fn.anchorB.edge]);
      const pa = resolveAnchor(fn.anchorA, chains), pb = resolveAnchor(fn.anchorB, chains);
      if (pa.err || pb.err || dist(pa.p, s2.A) > 1e-12 || dist(pb.p, s2.B) > 1e-12) carryBad++;
      if (dist(s2.A, d2.A) > 1e-6 || dist(s2.B, d2.B) > 1e-6) carryMoved++;
    }
    push('Moving an early fold carries later folds along', carryBad === 0 && carryMoved > 20, carryRuns + ' edits of nose fold 1, nose fold 2 moved with its edges in ' + carryMoved);

    // 8. Parameter sweeps from the dart: every step is valid, and the legal range is recorded
    const ranges = [];
    let sweepBad = 0;
    for (const f of dart) {
      if (f.linked) continue;
      for (const prm of (f.mode === 'pose' ? ['a', 'b', 'angle'] : (f.mode === 'part' ? ['a'] : ['a', 'b']))) {
        const v0 = getParam(dart, f.id, prm), rg = paramRange(dart, f.id, prm), st = prm === 'angle' ? 2 : 0.005;
        let lo = v0, hi = v0;
        for (let v = v0 - st; v >= rg[0] - 1e-12; v -= st) { const L = withParam(dart, f.id, prm, v); const r = solve(L, { light: true }); if (!r.ok) break; lo = v; }
        for (let v = v0 + st; v <= rg[1] + 1e-12; v += st) { const L = withParam(dart, f.id, prm, v); const r = solve(L, { light: true }); if (!r.ok) break; hi = v; }
        const mid = solve(withParam(dart, f.id, prm, (lo + hi) / 2));
        if (!mid.ok || !finite(mid)) sweepBad++;
        ranges.push({ fold: f.id, param: prm, dart: v0, lo: lo, hi: hi });
      }
    }
    push('Single-parameter sweeps from the dart stay valid', sweepBad === 0, ranges.length + ' sweeps');

    // 9. Random drags never leave an invalid state or a NaN
    let L = dart, invalid = 0, nan = 0, thrown = 0, clampedN = 0, layerBad = 0, layerRuns = 0, asym = 0, invalidErr = null;
    const ids = dart.map((f) => f.id);
    const chunk = (opts.chunk || 250);
    for (let i = 0; i < drags; i++) {
      try {
        if (rand() < 0.03) { // a link toggle that would make the plane illegal is refused
          const id = ['noseR1', 'noseR2', 'wingR', 'trimR'][Math.floor(rand() * 4)], L2 = setLinked(L, id, rand() < 0.5);
          if (isLegal(L2)) L = L2;
        }
        const id = ids[Math.floor(rand() * ids.length)], f = byId(normalize(L), id);
        const prms = f.mode === 'pose' ? ['a', 'b', 'angle'] : (f.mode === 'part' ? ['a'] : ['a', 'b']);
        const prm = prms[Math.floor(rand() * prms.length)];
        const cur = getParam(L, id, prm), span = prm === 'angle' ? 30 : 0.1;
        const c = clampParam(L, id, prm, cur + (rand() * 2 - 1) * span, { step: prm === 'angle' ? 6 : 0.04, iters: 10 });
        if (c.clamped) clampedN++;
        const t1 = nowMs();
        const r = solve(c.list);
        timing.push(nowMs() - t1);
        if (!r.ok) { invalid++; if (!invalidErr) invalidErr = r.err + ' (light solve ' + (solve(c.list, { light: true }).ok ? 'ok' : 'fails') + ')'; continue; }
        if (!finite(r)) { nan++; continue; }
        L = c.list;
        if (Math.abs(r.sym.cgOffset) > 1e-6) asym++;
        if (i % 50 === 0) { const lc2 = layerCheck(r, 60, rand); layerRuns++; if (lc2.bad) layerBad++; }
      } catch (e) { thrown++; if (thrown < 3 && typeof console !== 'undefined') console.error(e); }
      if (onProgress && i % chunk === 0) onProgress(i / drags);
    }
    push(drags + ' random drags never leave an invalid state or a NaN', invalid === 0 && nan === 0 && thrown === 0,
      clampedN + ' drags clamped at a limit, ' + asym + ' lopsided planes, invalid ' + invalid + ', NaN ' + nan + ', errors ' + thrown + (invalidErr ? '. First invalid: ' + invalidErr : ''));
    push('Edited planes keep layer counts that match the oracle', layerBad === 0, layerRuns + ' edited planes checked');

    // 10. Solve time
    const ts = timing.slice().sort((a, b) => a - b);
    const q = (p) => ts.length ? ts[Math.min(ts.length - 1, Math.floor(p * ts.length))] : 0;
    const dartT = []; for (let i = 0; i < 20; i++) { P1CACHE.clear(); const t1 = nowMs(); solve(dart); dartT.push(nowMs() - t1); }
    dartT.sort((a, b) => a - b);
    push('Solve time (placeholder target 2 ms)', true, 'full dart solve, no cache: median ' + dartT[10].toFixed(2) + ' ms. After a drag: median ' + q(0.5).toFixed(2) + ' ms, 95% ' + q(0.95).toFixed(2) + ' ms');
    if (onProgress) onProgress(1);
    return { results: out, ranges: ranges, timing: { dartMedian: dartT[10], dragMedian: q(0.5), drag95: q(0.95), dragMax: q(1) } };
  }

  return {
    BUILD: BUILD, PHYSICS: PHYSICS, TOL: TOL, DART_INTENT: DART_INTENT, FOLD_NAMES: FOLD_NAMES, STEP_NAMES: STEP_NAMES,
    buildDart: buildDart, solve: solve, clampParam: clampParam, getParam: getParam, withParam: withParam,
    setLinked: setLinked, tryLink: tryLink, paramRange: paramRange, turnFold: turnFold, normalize: normalize, frameAt: frameAt, runTests: runTests,
    nameOfBody: nameOfBody, _internal: { outlineChains: outlineChains, polyArea: polyArea, pointIn: pointIn, massProps: massProps, unionStats: unionStats, oracleLayers: oracleLayers, P1CACHE: P1CACHE }
  };
})();
if (typeof module !== 'undefined') module.exports = FBF;
/* ==== FBF:ENGINE END ==== */
