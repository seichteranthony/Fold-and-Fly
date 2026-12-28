// The picture of a slide (build 292, anew in build 293). proc/slide.js says what the spider does and where each joint stands, and render/slide.wgsl puts it into a copy of the plane that the brush then draws. The brush's own tables for the plane with the plate and for the bigger plane are made ahead, a little in each picture, so the slide starts and ends with no wait.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.slidePic = (function () {
  'use strict';
  const F = FBF, HEAD = 32, ROW = 12, MS = 3; // MS: ms of a picture, at the most, for the tables. Claude's number
  async function create(X) { // X: the brush (render/brush.js). Its copies of the engine's buffers, the kernels, and the page's numbers
    const E = X.R.E, dev = X.R.dev, U = GPUBufferUsage, mk = (b, u) => dev.createBuffer({ size: Math.max(16, Math.ceil(b / 16) * 16), usage: u | U.COPY_DST }), n = E.n, St = E.St; if (!F.slide || !(St.hullX && St.hullX.length > 1) || !(St.nQ > 0)) return null;
    const Y = { X: X, E: E, on: null, W: null, next: null, plain: null, fell: null, words: HEAD + ROW * n + E.m, size: { pos: 32 * n, old: 48 * n, trn: 32 * n, mrk: 4 * E.mrkWords, pap: E.papBytes }, buf: {} }; for (const k in Y.size) Y.buf[k] = mk(Y.size[k], U.STORAGE); Y.tab = mk(4 * Y.words, U.STORAGE); Y.tmp = mk(16 * (8 + 6 * n + E.m + 6 * St.nQ), U.STORAGE); Y.u = new Uint32Array(Y.words); Y.f = new Float32Array(Y.u.buffer); Y.vis = new Uint8Array(E.m); Y.put = new Uint8Array(St.n);
    const mod = dev.createShaderModule({ code: F.wgsl.slide }), bgl = dev.createBindGroupLayout({ entries: [0, 1, 2, 3, 4, 5, 6].map((b) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: b !== 5 ? 'storage' : 'read-only-storage' } })) }), lay = dev.createPipelineLayout({ bindGroupLayouts: [bgl] }); [Y.pg, Y.pj, Y.pp] = await Promise.all(['slideG', 'slideJ', 'slideP'].map((e) => dev.createComputePipelineAsync({ layout: lay, compute: { module: mod, entryPoint: e } })));
    Y.bg = dev.createBindGroup({ layout: bgl, entries: [Y.buf.pos, Y.buf.old, Y.buf.trn, Y.buf.mrk, Y.buf.pap, Y.tab, Y.tmp].map((b, i) => ({ binding: i, resource: { buffer: b } })) }); return Y;
  }
  function drop(Y) { if (Y) { for (const k in Y.buf) Y.buf[k].destroy(); Y.tab.destroy(); Y.tmp.destroy(); } }
  const table = (St, brk) => ({ brk: brk, job: F.brush.planned(St, brk), info: null });
  function some(t, ms) { if (t.info) return true; const e = performance.now(); do { const r = t.job.next(); if (r.done) { t.info = r.value; t.job = null; return true; } } while (performance.now() - e < ms); return false; } // a table's next piece of work: is it made
  function ready(Y, W) { // the picture W's two tables, a piece at a time. set: the plate can show. wide: the bigger plane too
    if (!W.t) W.t = { a: table(W.St, W.a.brk), b: table(W.St, W.b.brk) }; if (W.wide) return; const [p, q] = W.up ? [W.t.a, W.t.b] : [W.t.b, W.t.a]; if (some(p, MS)) { W.set = true; if (some(q, MS)) W.wide = true; } }
  function wear(Y, t) { Y.X.look = t ? Y.buf : null; const u = t || Y.plain; F.brush.swap(Y.X, u.brk, u.info); Y.on = t; } // the brush draws the copy with table t from now on, or (none) the engine's own buffers again
  function show(Y, G, X, enc) { // before a picture is drawn: true while the slide's copy is what the brush draws, and then the brush does not look for changes of the plane by itself
    if (!Y || Y.X !== X) return false; const S = F.slide, V = S.it(), r = V.run || V.pack, k = G.C.k; if (r) { ready(Y, r.view); if (r.view.wide && r.next && !V.run) ready(Y, r.next.view); }
    let w = S.now(k); if (!w) { if (Y.on) { const o = Y.last; if (o && o.r.flip >= 0 && k >= o.r.flip) Y.plain = o.W.up ? o.W.t.b : o.W.t.a; wear(Y, null); X.ver = NaN; Y.last = null; } return false; } // (the plane that the steps have now: the bigger one after a slide out, the smaller one after a slide in, or the one from before)
    if (!Y.on) Y.plain = { brk: X.brk, info: X.info }; if (w.W !== Y.W && Y.last && Y.last.r === w.r && !w.W.set) w = Y.last; Y.W = w.W; Y.last = w; const t = w.W.t[w.t]; if (Y.on !== t) wear(Y, t); fill(Y, G, w, k);
    const E = Y.E, dev = X.R.dev, n = Y.u[0]; dev.queue.writeBuffer(Y.tab, 0, Y.u, 0, HEAD + ROW * n + E.m); for (const q in Y.size) enc.copyBufferToBuffer(E.buf[q], 0, Y.buf[q], 0, Y.size[q]);
    const c = enc.beginComputePass(); c.setBindGroup(0, Y.bg); c.setPipeline(Y.pg); c.dispatchWorkgroups(Math.ceil(Math.max(n, E.m) / 64)); c.setPipeline(Y.pj); c.dispatchWorkgroups(Math.ceil(n / 64)); c.setPipeline(Y.pp); c.dispatchWorkgroups(Math.ceil(E.m / 64)); c.end(); return true;
  }
  const O = [0, 0, 0], D2 = [0, 0];
  function fill(Y, G, w, k) { // the page's numbers for the kernels at the step k
    const S = F.slide, W = w.W, b = W[w.t], g = b.g, n = g.length, u = Y.u, f = Y.f, m = Y.E.m, P = W.St.pos, slot = G.C.two === k ? 2 : 1, t = S.falls(w.r, k), at = HEAD + ROW * n; u[0] = n; u[1] = m; u[2] = W.St.nS; u[3] = W.near.length; for (let c = 0; c < 3; c++) f[12 + c] = 0; W.near.forEach((j, i) => { u[4 + i] = j; for (let c = 0; c < 3; c++) f[12 + c] += P[4 * j + c] / W.near.length; });
    u[15] = t > 0 ? (Y.fell === w.r ? 2 : 1) : 0; Y.fell = t > 0 ? w.r : null; if (u[15] === 1) Y.slot = slot; S.drift(t, D2); f[16] = D2[0]; f[17] = D2[1] * S.FPS / (Y.slot || 1); S.drift(S.falls(w.r, k - slot), D2); f[18] = D2[0]; f[19] = D2[1] * S.FPS / (Y.slot || 1); // (the speed is the way of one slot)
    const N = Y.N || (Y.N = new Float64Array(Y.E.n)); for (let i = 0; i < n; i++) { const q = g[i], o = HEAD + ROW * i; u[o] = q.j; u[o + 1] = q.ride ? 1 : t > 0 ? 2 : 0; u[o + 2] = q.ride ? q.src : 0; S.place(w, q, k, O); f[o + 4] = O[0]; f[o + 5] = O[1]; f[o + 6] = O[2]; N[i] = q.ride ? q.X - W.D + 1000 * W.sg * O[0] : 1000 * W.sg * O[0]; S.place(w, q, k - slot, O); f[o + 8] = O[0]; f[o + 9] = O[1]; f[o + 10] = O[2]; }
    for (let p = 0; p < m; p++) u[at + p] = b.code[p]; const vis = Y.vis; if (w.t === 'a') { for (const p of W.lay) u[at + p] = W.place[p] < w.r.laid && whole(W, p, t) ? 1 : 2; } else { for (const e of W.list) { e.v = S.shows(w, e, k, N); u[at + e.p] = e.v ? 1 : 2; } }
    const X = Y.X, St = W.St; for (let i = 0; i < X.nProp; i++) { const j = St.props[X.of[i]][0]; let on = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !on; e++) { const s = St.inc[e] >> 1; if (s < St.nS && St.part[s] !== 'crew' && (b.brk[s] & 64) === 0 && (u[at + s] & 3) !== 2) on = true; } X.prop[16 * i + 1] = on ? F.brush.W.prop : 0.0005; } // a prop whose sticks do not show has no blades
  }
  function whole(W, p, t) { if (!(t > 0)) return true; const l = F.split.ends(W.St, p), c = W.a.g[W.a.of[l[0]]].c; for (const j of l) if (W.a.g[W.a.of[j]].c !== c) return false; return true; } // a plate that falls breaks in three: what joins two of its pieces is gone
  return { create: create, drop: drop, show: show };
})();
