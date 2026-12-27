// The picture of a body that slides out or in (build 292). proc/slide.js says what the spider does and where the body stands, and render/slide.wgsl puts it into a copy of the plane that the brush then draws. The brush's own tables for the plane with the folded body and with the open one are made ahead, a little in each picture, so the slide starts and ends with no wait.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.slidePic = (function () {
  'use strict';
  const F = FBF, HEAD = 16, MS = 3; // MS: ms of a picture, at the most, for the tables. Claude's number
  async function create(X) { // X: the brush (render/brush.js). Its copies of the engine's buffers, the kernel, and the page's numbers
    const E = X.R.E, dev = X.R.dev, U = GPUBufferUsage, mk = (b, u) => dev.createBuffer({ size: Math.max(16, Math.ceil(b / 16) * 16), usage: u | U.COPY_DST }), n = E.n, St = E.St; if (!F.slide || !(St.hullX && St.hullX.length > 1) || !(St.nQ > 0)) return null;
    const Y = { X: X, E: E, on: null, r: null, a: null, b: null, words: HEAD + 8 * n + E.m, size: { pos: 32 * n, old: 48 * n, trn: 32 * n, mrk: 4 * E.mrkWords, pap: E.papBytes }, buf: {} }; for (const k in Y.size) Y.buf[k] = mk(Y.size[k], U.STORAGE); Y.tab = mk(4 * Y.words, U.STORAGE); Y.u = new Uint32Array(Y.words); Y.f = new Float32Array(Y.u.buffer);
    const mod = dev.createShaderModule({ code: F.wgsl.slide }), bgl = dev.createBindGroupLayout({ entries: [0, 1, 2, 3, 4, 5].map((b) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: b < 5 ? 'storage' : 'read-only-storage' } })) }), lay = dev.createPipelineLayout({ bindGroupLayouts: [bgl] }); [Y.pj, Y.pp] = await Promise.all(['slideJ', 'slideP'].map((e) => dev.createComputePipelineAsync({ layout: lay, compute: { module: mod, entryPoint: e } })));
    Y.bg = dev.createBindGroup({ layout: bgl, entries: [Y.buf.pos, Y.buf.old, Y.buf.trn, Y.buf.mrk, Y.buf.pap, Y.tab].map((b, i) => ({ binding: i, resource: { buffer: b } })) }); return Y;
  }
  function drop(Y) { if (Y) { for (const k in Y.buf) Y.buf[k].destroy(); Y.tab.destroy(); } }
  const table = (St, brk) => ({ brk: brk, job: F.brush.planned(St, brk), info: null });
  function some(t, ms) { if (!t || t.info) return true; const e = performance.now(); do { const r = t.job.next(); if (r.done) { t.info = r.value; t.job = null; return true; } } while (performance.now() - e < ms); return false; } // a table's next piece of work: is it made
  function begin(Y, r) { // a slide: its two tables. a: the plane with the folded body. b: with the open one, which on the way in is the plane as it stood
    const St = Y.E.St, nS = St.nS, W = r.view, m = nS + St.nQ, a = new Uint32Array(m), b = new Uint32Array(m), no = (p) => (p < nS ? 96 : 255); Y.r = r;
    for (let p = 0; p < m; p++) { const was = r.mrk[p], stood = p < nS ? (was & 64) === 0 : was !== 255; if (r.up) { a[p] = W.kind[p] === 1 ? 0 : stood ? was : no(p); b[p] = W.kind[p] ? 0 : stood && !W.late[p] ? was : no(p); } else { a[p] = W.kind[p] === 1 || (r.has[p] && !W.kind[p]) ? 0 : no(p); b[p] = was; } }
    Y.a = table(St, a); Y.b = table(St, b);
  }
  function wear(Y, t) { const X = Y.X; X.look = t ? Y.buf : null; const u = t || Y.on; F.brush.swap(X, u.brk, u.info); Y.on = t; } // the brush draws the copy with table t from now on, or (none) the engine's own buffers again
  function show(Y, G, X, enc) { // before a picture is drawn: true while the slide's copy is what the brush draws, and then the brush does not look for changes of the plane by itself
    if (!Y || Y.X !== X) return false; const V = F.slide.it(), r = V.run, k = G.C.k; if (r && r !== Y.r) { if (Y.on) wear(Y, null); begin(Y, r); }
    if (r && r === Y.r) { const W = r.view; if (r.up ? some(Y.a, MS) && ((W.set = true), some(Y.b, MS)) : some(Y.b, MS) && some(Y.a, MS)) W.wide = W.set = true; }
    const live = r && r === Y.r && (r.up ? r.ph !== 'ready' && !(r.flip >= 0 && k >= r.flip) : r.flip >= 0 && k >= r.flip); if (!live) { if (Y.on) { wear(Y, null); X.ver = NaN; } return false; }
    const open = F.slide.outside(r, k), t = open ? Y.b : Y.a; if (!t.info) while (!some(t, 50)); if (Y.on !== t) wear(Y, t); fill(Y, G, r, k, open); fold(Y, r);
    const E = Y.E, dev = X.R.dev; dev.queue.writeBuffer(Y.tab, 0, Y.u, 0, HEAD + 8 * r.view.ghost.length + E.m); for (const q in Y.size) enc.copyBufferToBuffer(E.buf[q], 0, Y.buf[q], 0, Y.size[q]);
    const c = enc.beginComputePass(); c.setBindGroup(0, Y.bg); c.setPipeline(Y.pj); c.dispatchWorkgroups(Math.ceil(r.view.ghost.length / 64)); c.setPipeline(Y.pp); c.dispatchWorkgroups(Math.ceil(E.m / 64)); c.end(); return true;
  }
  function fill(Y, G, r, k, open) { // the page's numbers for the kernel at the step k
    const St = Y.E.St, P = St.pos, W = r.view, g = W.ghost, n = g.length, u = Y.u, f = Y.f, m = Y.E.m, S = F.slide; u[0] = n; u[1] = m; u[2] = St.nS; u[3] = W.near.length; for (let c = 0; c < 3; c++) f[12 + c] = 0; W.near.forEach((j, i) => { u[4 + i] = j; for (let c = 0; c < 3; c++) f[12 + c] += P[4 * j + c] / W.near.length; });
    const s1 = S.outAt(r, k), s0 = S.outAt(r, k - (G.C.two === k ? 2 : 1)); for (let i = 0; i < n; i++) { const q = g[i], o = HEAD + 8 * i, x = S.roll(q.X, q.F, q.h, s1); u[o] = q.j; f[o + 1] = (W.x0 + W.sg * x) / 1000; f[o + 5] = (W.x0 + W.sg * S.roll(q.X, q.F, q.h, s0)) / 1000; f[o + 2] = f[o + 6] = P[4 * q.j + 1]; f[o + 3] = f[o + 7] = P[4 * q.j + 2]; u[o + 4] = 0; q.x = x; }
    const o = HEAD + 8 * n, left = r.torn ? 256 * (1 - (k - r.ts) / r.n1) : 256; for (let p = 0; p < m; p++) { // (left: after a hit the parts go here and there)
      const kd = W.kind[p]; let v = 0; if (kd === 0) v = open && W.late[p] ? 2 : 0; else if (kd === 1) v = open || W.place[p] < r.laid ? 1 : 2; else if (!open) v = 2; else if (kd === 2) v = 1; else { v = 1; const a = p < St.nS ? 4 * p : 0; if (p < St.nS) { for (let e = 0; e < 2; e++) if (off(W, St.lnk[a + e])) v = 2; } else for (let e = 0; e < 4; e++) if (off(W, St.sq[8 * (p - St.nS) + e])) v = 2; } u[o + p] = v === 1 && (Math.imul(p + 7, 2654435761) >>> 24) >= left ? 2 : v; }
  }
  function off(W, j) { const i = W.of[j]; return i >= 0 && Math.abs(W.ghost[i].x - W.ghost[i].X) > F.slide.NEAR; }
  function fold(Y, r) { const X = Y.X; for (let i = 0; i < X.nProp; i++) { const j = X.R.E.St.props[X.of[i]][0]; X.prop[16 * i + 1] = Math.min(F.brush.W.prop, F.slide.room(j, F.brush.W.prop, 0.0005)); } } // the blades of the body that slides have no room yet: they are folded
  return { create: create, drop: drop, show: show };
})();
