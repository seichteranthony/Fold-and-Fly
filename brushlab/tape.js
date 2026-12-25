// The brush lab's tape: it reads data/tape.bin (brushlab/pack.js) and stands in for the particle engine. It fills the engine's own buffers that the renderer reads (pos, old, trn, mrk, pap, and the plane's fixed tables)
// for any moment of a take, so the game's renderer and the brush both draw from the same buffers as in the game. It holds no physics.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.tape = (function () {
  'use strict';
  const TY = { Float32Array: Float32Array, Uint32Array: Uint32Array, Uint16Array: Uint16Array, Int16Array: Int16Array, Uint8Array: Uint8Array };
  function parse(buf) { // the unpacked file: its header, and each array by its number
    const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), pre = (4 + n + 7) & ~7, arr = (r) => new TY[r.t](buf, pre + H.at[r.i], r.n);
    const back = (r, rows, w) => { const b = arr(r), m = rows * w, X = new Int16Array(m); let p = 0; for (let q = 0; q < w; q++) { let a = 0, c = 0; for (let i = 0; i < rows; i++, p++) { const z = b[p] | (b[m + p] << 8), d = (z >>> 1) ^ -(z & 1), v = ((i === 0 ? d : i === 1 ? d + a : d + 2 * a - c) << 16) >> 16; X[i * w + q] = v; c = a; a = v; } } return X; };
    return H.takes.map((T) => { const o = Object.assign({}, T); for (const k of ['t', 'c', 'v', 'flap', 'R', 'idx', 'brk', 'ev', 'pap', 'pat', 'none']) o[k] = arr(T[k]); o.x = back(T.x, T.rows, o.idx.length * 3); o.q = back(T.q, T.rows, o.idx.length * 4); o.secs = o.t[T.rows - 1]; return o; });
  }
  function world(St) { const W = FBF.world.numbers(St); W.caps = []; W.glide = null; return W; }
  function lay(W, x, y) { const p = FBF.world.patchFor(W, x, y, 1, [0, 0, 0]); if (W.mesh.mode === 1 && p[0] === W.mesh.ix && p[1] === W.mesh.iy) return false; FBF.world.patch(W, p[0], p[1], 1); return true; } // the ground mesh under the plane, as the game moves it
  function stage(gpu, St, W) { // the engine's buffers that render/render.js reads, with the plane's fixed tables as particle/engine.js's create fills them
    const dev = gpu.dev, U = GPUBufferUsage, L = FBF.LAYOUT, n = St.n, nL = St.nL, E = { St: St, W: W, n: n, nS: St.nS, buf: {}, gpu: gpu }, mk = (k, b) => { E.buf[k] = dev.createBuffer({ size: Math.max(16, b), usage: U.STORAGE | U.COPY_DST | U.COPY_SRC }); }, put = (k, a) => { mk(k, a.byteLength); dev.queue.writeBuffer(E.buf[k], 0, a); };
    mk('pos', n * 32); mk('trn', n * 32); mk('old', 4 * (n * L.old.joint + L.old.last + St.nS * L.old.stick)); mk('mrk', 4 * (2 * (St.nS + St.nQ) + St.nQ + 64)); mk('pap', St.nQ * 96); mk('pcs', (5 * n + 16 + Math.ceil(n / 64) + 4) * 4); mk('sum', L.sumSlots * L.sum * 4); put('rst', St.pos); put('lnk', St.lnk);
    const nF = St.flap ? St.flap.n : 0, At = FBF.engine.sqrAt(St), sqr = new Uint32Array(Math.max(4, (At.rows + nF) * 4)), sqf = new Float32Array(sqr.buffer);
    for (let s = 0; s < St.nQ; s++) { for (let c = 0; c < 8; c++) sqr[s * 24 + c] = St.sq[s * 8 + c]; for (let e = 0; e < 16; e++) sqf[s * 24 + 8 + e] = St.su[s * 16 + e]; }
    if (St.flapWord) sqr.set(St.flapWord, At.flaps * 4);
    if (St.gearKind) for (let j = 0; j < n; j++) sqr[At.gear * 4 + (j >> 4)] |= St.gearKind[j] << (2 * (j & 15));
    for (let f = 0; f < nF; f++) { const o = (At.rows + f) * 4; for (let c = 0; c < 3; c++) sqf[o + c] = St.flap.axis[f][c]; sqr[o + 3] = St.flap.g[f] | ((St.flap.rib[f] + 64) << 3); }
    put('sqr', sqr); const lne = new Float32Array(nL * 12); for (let k = 0; k < nL; k++) for (let c = 0; c < 4; c++) lne[k * 12 + c] = St.lne[k * 4 + c]; put('lne', lne);
    E.pos = new Float32Array(n * 8); E.old = new Float32Array(n * 12); E.trn = new Float32Array(n * 8); E.pap = new Float32Array(St.nQ * 24); E.mrk = new Uint32Array(St.nS + St.nQ); E.mid = [0, 0, 0]; E.vel = [0, 0, 0]; E.R = new Float32Array(9); E.row = -1; E.take = null; E.flap = new Float32Array(5); return E;
  }
  function show(E, T, t) { // the moment t (s) of the take T into the buffers. It returns the blend between the two rows round it (the renderer's cam.a.x)
    const n = T.rows, St = E.St, dev = E.gpu.dev; let i = E.take === T && E.row >= 0 && T.t[E.row] <= t ? E.row : 0; if (E.take !== T) { E.row = -1; E.take = T; }
    while (i < n - 2 && T.t[i + 1] <= t) i++; const a = Math.max(0, Math.min(1, (t - T.t[i]) / (T.t[i + 1] - T.t[i]))), J = T.idx, m = J.length, X = T.x, Q = T.q, c = T.c, c0 = T.c0, o0 = i * m * 3, o1 = o0 + m * 3, q0 = i * m * 4, q1 = q0 + m * 4;
    for (let k = 0; k < 3; k++) { E.mid[k] = c0[k] + c[i * 3 + k] + a * (c[i * 3 + 3 + k] - c[i * 3 + k]); E.vel[k] = T.v[i * 3 + k] + a * (T.v[i * 3 + 3 + k] - T.v[i * 3 + k]); } for (let k = 0; k < 9; k++) E.R[k] = T.R[i * 9 + k]; for (let k = 0; k < 5; k++) E.flap[k] = T.flap[i * 5 + k] + a * (T.flap[i * 5 + 5 + k] - T.flap[i * 5 + k]);
    if (E.row !== i) { // two new rows: the places and the marks
      if (E.row < 0) { E.pos.fill(0); E.old.fill(0); E.trn.fill(0); for (let j = 0; j < St.n; j++) E.trn[j * 8 + 3] = 1; }
      for (let k = 0; k < m; k++) { const j = J[k]; for (let d = 0; d < 3; d++) { E.old[j * 12 + d] = c0[d] + c[i * 3 + d] + 1e-4 * X[o0 + k * 3 + d]; E.pos[j * 8 + d] = c0[d] + c[i * 3 + 3 + d] + 1e-4 * X[o1 + k * 3 + d]; } }
      if (E.row < 0 || E.row > i) { E.mrk.set(T.brk); E.evAt = 0; } while (E.evAt < T.ev.length && T.ev[E.evAt] <= i) { E.mrk[T.ev[E.evAt + 1]] = T.ev[E.evAt + 2]; E.evAt += 3; }
      dev.queue.writeBuffer(E.buf.pos, 0, E.pos); dev.queue.writeBuffer(E.buf.old, 0, E.old); dev.queue.writeBuffer(E.buf.mrk, 0, E.mrk); E.row = i;
    }
    for (let k = 0; k < m; k++) { const j = J[k] * 8, p = q0 + k * 4, r = q1 + k * 4, x = Q[p] + a * (Q[r] - Q[p]), y = Q[p + 1] + a * (Q[r + 1] - Q[p + 1]), z = Q[p + 2] + a * (Q[r + 2] - Q[p + 2]), w = Q[p + 3] + a * (Q[r + 3] - Q[p + 3]), l = 1 / Math.sqrt(x * x + y * y + z * z + w * w); E.trn[j] = x * l; E.trn[j + 1] = y * l; E.trn[j + 2] = z * l; E.trn[j + 3] = w * l; } // the turns blend here, so the slow motion is smooth
    dev.queue.writeBuffer(E.buf.trn, 0, E.trn);
    const P = E.pap, B = T.pap; P.fill(0); for (let k = 0; k < T.none.length; k++) P[T.none[k] * 24 + 3] = 11;
    let p = T.pat[i]; for (let r = T.pat[i + 1]; r < T.pat[i + 2]; r++) { const s = B[r * 11], K = B[r * 11 + 1], o = s * 24, b = r * 11; while (p < T.pat[i + 1] && B[p * 11] < s) p++; const f = p < T.pat[i + 1] && B[p * 11] === s && (B[p * 11 + 1] >= 9) === (K >= 9) ? p * 11 : b; // the loose paper: its row before, when it was loose the same way
      const E1 = K >= 9; for (let d = 0; d < 3; d++) { P[o + d] = 1e-4 * B[b + 2 + d]; P[o + 8 + d] = 1e-4 * B[f + 2 + d]; if (E1) { P[o + 12 + d] = (B[f + 5 + d] + a * (B[b + 5 + d] - B[f + 5 + d])) / 32767; P[o + 20 + d] = (B[f + 8 + d] + a * (B[b + 8 + d] - B[f + 8 + d])) / 32767; } } P[o + 3] = K; } // its frame blends here, so its spin (vec4 4) stays 0
    dev.queue.writeBuffer(E.buf.pap, 0, P); return a;
  }
  const FADE = 0.6, qa = new Float64Array(4);
  function pose(E, T, t, w, th, up) { // the plane at the moment t (s) of the take T, turned from the way it flew to the heading th (rad from +y toward +x) and up (rad) over it, its middle at the origin, into E.px and E.pq with the share w
    const n = T.rows; let i = 0, h = n - 2; while (i < h) { const m = (i + h + 1) >> 1; if (T.t[m] <= t) i = m; else h = m - 1; } const a = Math.max(0, Math.min(1, (t - T.t[i]) / (T.t[i + 1] - T.t[i]))), m = T.idx.length, X = T.x, Q = T.q, o0 = i * m * 3, o1 = o0 + m * 3, q0 = i * m * 4, q1 = q0 + m * 4, vx = T.v[i * 3] + a * (T.v[i * 3 + 3] - T.v[i * 3]), vy = T.v[i * 3 + 1] + a * (T.v[i * 3 + 4] - T.v[i * 3 + 1]);
    const ph = Math.atan2(vx, vy) - th, c = Math.cos(ph), s = Math.sin(ph), zs = Math.sin(ph / 2), zc = Math.cos(ph / 2), px = E.px, pq = E.pq, us = Math.sin(up / 2), uc = Math.cos(up / 2), ax = us * Math.cos(th), ay = -us * Math.sin(th), cu = Math.cos(up), su = Math.sin(up), fx = Math.sin(th), fy = Math.cos(th);
    for (let k = 0; k < m; k++) { const p = o0 + k * 3, r = o1 + k * 3, x = 1e-4 * (X[p] + a * (X[r] - X[p])), y = 1e-4 * (X[p + 1] + a * (X[r + 1] - X[p + 1])), z = 1e-4 * (X[p + 2] + a * (X[r + 2] - X[p + 2])); const X1 = x * c - y * s, Y1 = x * s + y * c, l = X1 * fx + Y1 * fy, l1 = l * cu - z * su - l; px[k * 3] += w * (X1 + l1 * fx); px[k * 3 + 1] += w * (Y1 + l1 * fy); px[k * 3 + 2] += w * (z * cu + l * su);
      const u = q0 + k * 4, v = q1 + k * 4; for (let d = 0; d < 4; d++) qa[d] = (Q[u + d] + a * (Q[v + d] - Q[u + d])) / 16383; const e0 = zc * qa[0] - zs * qa[1], e1 = zc * qa[1] + zs * qa[0], e2 = zc * qa[2] + zs * qa[3], e3 = zc * qa[3] - zs * qa[2], bx = uc * e0 + ax * e3 + ay * e2, by = uc * e1 + ay * e3 - ax * e2, bz = uc * e2 + ax * e1 - ay * e0, bw = uc * e3 - ax * e0 - ay * e1, g = pq[k * 4] * bx + pq[k * 4 + 1] * by + pq[k * 4 + 2] * bz + pq[k * 4 + 3] * bw < 0 ? -w : w; pq[k * 4] += g * bx; pq[k * 4 + 1] += g * by; pq[k * 4 + 2] += g * bz; pq[k * 4 + 3] += g * bw; }
    for (let k = 0; k < 5; k++) E.flap[k] += w * (T.flap[i * 5 + k] + a * (T.flap[i * 5 + 5 + k] - T.flap[i * 5 + k]));
  }
  function carry(E, T, t, at, th, v, up) { // the take T over and over (its end blends into its start), with the plane's middle at the point at, on the heading th at v m/s, climbing at up (rad): a flight as long as the valley
    const J = T.idx, m = J.length, L = T.t[T.rows - 1] - FADE, q = t % L, x = q / FADE; if (E.take !== T) { show(E, T, 0); E.px = new Float32Array(m * 3); E.pq = new Float32Array(m * 4); } E.px.fill(0); E.pq.fill(0); E.flap.fill(0); const w = t >= L && x < 1 ? x * x * (3 - 2 * x) : 1; if (w > 0) pose(E, T, q, w, th, up); if (w < 1) pose(E, T, q + L, 1 - w, th, up);
    E.vel[0] = v * Math.sin(th); E.vel[1] = v * Math.cos(th); E.vel[2] = 0; return put(E, J, at);
  }
  function put(E, J, at) { // the plane of E.px and E.pq round the point at, into the engine's buffers
    const m = J.length; for (let k = 0; k < 3; k++) E.mid[k] = at[k];
    for (let k = 0; k < m; k++) { const j = J[k]; for (let d = 0; d < 3; d++) { const x = at[d] + E.px[k * 3 + d], hi = Math.fround(x); E.pos[j * 8 + d] = E.old[j * 12 + d] = hi; E.pos[j * 8 + 4 + d] = E.old[j * 12 + 4 + d] = x - hi; } const a = E.pq[k * 4], b = E.pq[k * 4 + 1], c = E.pq[k * 4 + 2], e = E.pq[k * 4 + 3], l = 1 / Math.sqrt(a * a + b * b + c * c + e * e); E.trn[j * 8] = a * l; E.trn[j * 8 + 1] = b * l; E.trn[j * 8 + 2] = c * l; E.trn[j * 8 + 3] = e * l; }
    const Q = E.gpu.dev.queue; Q.writeBuffer(E.buf.pos, 0, E.pos); Q.writeBuffer(E.buf.old, 0, E.old); Q.writeBuffer(E.buf.trn, 0, E.trn); E.row = -1; return 0;
  }
  function lies(E, T) { // the plane as the take T leaves it, for draw() below: each joint's place from the plane's middle, and its turn
    show(E, T, T.t[T.rows - 1]); const J = T.idx, m = J.length, o = { c: Float64Array.from(E.mid), x: new Float32Array(m * 3), q: new Float32Array(m * 4) }; for (let k = 0; k < m; k++) { for (let d = 0; d < 3; d++) o.x[k * 3 + d] = E.pos[J[k] * 8 + d] - o.c[d]; for (let d = 0; d < 4; d++) o.q[k * 4 + d] = E.trn[J[k] * 8 + d]; } return o;
  }
  const qm = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]], qr = (q, x, y, z) => { const a = 2 * (q[1] * z - q[2] * y), b = 2 * (q[2] * x - q[0] * z), c = 2 * (q[0] * y - q[1] * x); return [x + q[3] * a + q[1] * c - q[2] * b, y + q[3] * b + q[2] * a - q[0] * c, z + q[3] * c + q[0] * b - q[1] * a]; };
  const mix = (p, q, w) => { const s = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] < 0 ? -1 : 1, o = [0, 1, 2, 3].map((i) => (1 - w) * s * p[i] + w * q[i]), l = 1 / Math.hypot(o[0], o[1], o[2], o[3]); return o.map((v) => v * l); };
  function draw(E, A, T, t, at, th, w, up) { // the plane on its way from where it lies (A, about its joint A.k0) to how it stands in the take T at the moment t, level at the point at on the heading th: w of the way (0 to 1), and up m over that way. It turns as one body, and in its own frame each joint goes to its place
    const J = T.idx, m = J.length; if (!E.px || E.px.length !== m * 3) { E.px = new Float32Array(m * 3); E.pq = new Float32Array(m * 4); } const X = E.px, Q = E.pq, k0 = A.k0 * 4; X.fill(0); Q.fill(0); E.flap.fill(0); pose(E, T, t, 1, th, 0); const c = [0, 1, 2].map((d) => A.c[d] + w * (at[d] - A.c[d]) + (d === 2 ? up : 0));
    if (w < 1) { const inv = (q, o) => [-q[o], -q[o + 1], -q[o + 2], q[o + 3]], a = inv(A.q, k0), b = inv(Q, k0), R = mix(inv(a, 0), inv(b, 0), w); for (let k = 0; k < m; k++) { const p = qr(a, A.x[k * 3], A.x[k * 3 + 1], A.x[k * 3 + 2]), q = qr(b, X[k * 3], X[k * 3 + 1], X[k * 3 + 2]), x = qr(R, p[0] + w * (q[0] - p[0]), p[1] + w * (q[1] - p[1]), p[2] + w * (q[2] - p[2])), z = qm(R, mix(qm(a, A.q.subarray(k * 4, k * 4 + 4)), qm(b, Q.subarray(k * 4, k * 4 + 4)), w)); X.set(x, k * 3); Q.set(z, k * 4); } }
    E.vel[0] = E.vel[1] = E.vel[2] = 0; return put(E, J, c);
  }
  return { lies: lies, draw: draw, carry: carry, parse: parse, world: world, lay: lay, stage: stage, show: show };
})();
