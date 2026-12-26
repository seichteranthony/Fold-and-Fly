// The trees in the whole game: the part that plugs into the hook (brushgame/hook.js), and the only place that knows the forest's files. The woods stand where forestlab/woods.js plants them, forestlab/store.js grows them, forestlab/paint.js paints them,
// forestlab/limbs.js puts the wood on the plane's way into the step (particle/frame.wgsl's wod), and forestlab/bend.js bends and breaks it, so the plane hits what the page shows. With no grove in the page the hook flies without trees.
// - world(Wn): before the engine is made. The world says that it has wood
// - open(dev): what the land asks of the forest before its own pipelines are made
// - make(G, B): the forest beside the brush B (hook.js's: X the brush, L its land)
// - look(G, B): before the steps of a refresh: the wood on the plane's way. after(G, B, enc): the steps are recorded: the limbs as they leave them come back for the picture
// - drop(B): the brush goes. close(B), anew(B): for the numbers
// - show(G, B, cam, way, dt): before a picture: which trees stand, what of them grows, and what the picture's painter gets. over(B, p): what hangs in front of the plane
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.grove = (function () {
  'use strict';
  const F = FBF, BEHIND = 120, AHEAD = 420, MOST = 5000, STEP = 8; // the woods stand from so many m behind the plane to so many ahead of it, along the valley; the most trees at a time; m of flight between two looks at that stretch (forestlab's numbers)
  function span(St) { let a = 9, b = -9; for (let i = 0; i < St.n; i++) if ((St.fmJ[i] >> (St.forms - 1)) & 1) { a = Math.min(a, St.pos[i * 4]); b = Math.max(b, St.pos[i * 4]); } return b - a; } // the largest plane's span (m): the lanes have room for it
  function world(Wn) { Wn.wood = F.limbs.make(); }
  function open(dev) { return F.trees.open(dev); }
  async function make(G, B) { const T = B.T = { M: null, D: null, P: null, V: null, w: B.X.woods, stood: NaN, fresh: true, fly: { ring: G.ring, C: G.C, E: G.E, L: G.Wn.wood, bend: null, looked: -99, hs: 0, hv: NaN, turn: 0, far: 1, x: new Float64Array(3), v: new Float64Array(3) }, ver: NaN, gen: 0, reads: [], sent: null, broke: 0 };
    for (let i = 0; i < 3; i++) { const r = { buf: B.X.R.dev.createBuffer({ size: 4 * F.engine.WSW * F.engine.WOODN, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }), ids: new Int32Array(F.engine.WOODN), busy: false, gen: 0 }; r.done = () => { if (r.gen === T.gen && T.fly.bend) F.bend.read(T.fly.bend, new Uint32Array(r.buf.getMappedRange()), r.ids); r.buf.unmap(); r.busy = false; }; r.fail = () => { r.busy = false; }; T.reads.push(r); } // forestlab/fly.js's reads of the limbs
    plant(G, B); T.D = F.trees.create(B.X.R.dev, T.w, T.M, (x, y) => F.world.heightAt(G.Wn, x, y)); T.P = await F.paint.create(B.X, B.L, T.D); }
  function heal(T) { T.gen++; const b = T.fly.bend; if (b) { T.broke += b.broke; F.bend.heal(b, T.fly.E); } } // a new flight: every tree is whole again
  function plant(G, B) { const T = B.T; heal(T); T.V = B.L.V; T.M = F.woods.make(T.V, span(G.St), MOST); T.stood = NaN; T.fresh = true; }
  function look(G, B) { // proc/main.js's frame, before its steps
    const T = B.T, W = G.Wn.wood; if (!T || !T.D || !W) return; if (T.sent) { const r = T.sent; T.sent = null; r.buf.mapAsync(GPUMapMode.READ).then(r.done, r.fail); } // the submit that copies into it has gone
    if (G.testing || !F.main.internals.flying() || T.V !== B.L.V) { if (T.flew) { T.flew = false; heal(T); W.n = 0; F.engine.setWood(G.E, W.f, 0); T.fly.looked = -99; } return; } T.flew = true; if (G.C.paused) return;
    if (T.ver !== G.Sx.ver) { T.ver = G.Sx.ver; const P = G.St.pos, c = G.Sx.c; let m = 0; for (let i = 0; i < G.St.n; i++) if (G.Sx.on[i]) m = Math.max(m, Math.hypot(P[i * 4] - c[0], P[i * 4 + 1] - c[1], P[i * 4 + 2] - c[2])); T.fly.far = m; } F.fly.wood(T.fly, T.D);
  }
  function after(G, B, enc) { const T = B.T, b = T && T.fly.bend; if (!b || T.sent || !(G.Wn.wood.n > 0)) return; const r = T.reads.find((q) => !q.busy); if (!r) return; enc.copyBufferToBuffer(G.E.buf.wst, 0, r.buf, 0, 4 * F.engine.WSW * F.engine.WOODN); r.ids.set(b.id); r.busy = true; r.gen = T.gen; T.sent = r; }
  function show(G, B, cam, way, w, h, dt) {
    const T = B.T; if (!T || !T.D) return; if (T.V !== B.L.V) { const D = T.D; plant(G, B); D.M = T.M; D.S = T.M.V.S; D.o.S = D.S; D.known.fill(-1); D.free.forEach((a, p) => { a.length = 0; for (let i = F.trees.BLOCKS[p] - 1; i >= 0; i--) a.push(i); }); D.mc.x = D.mc.y = NaN; D.mc.at = -1; } // the world's scale changed: another valley, other woods
    const m = B.L.X.hi.s * T.V.S; if (!(Math.abs(m - T.stood) < STEP)) { if (!(Math.abs(m - T.stood) < AHEAD)) T.fresh = true; T.stood = m; F.woods.stretch(T.M, m - BEHIND, m + AHEAD, T.D.drop); } F.trees.update(T.D, cam, way, w, h, dt, T.fresh ? 40 : undefined); T.fresh = false; if (T.fly.bend) F.bend.draw(T.fly.bend, B.t, T.D.ground); // a place that is new gets 40 ms of growth at once: the flight has not begun yet
  }
  function over(B, p) { if (B.T && B.T.P && B.L.woods) F.paint.over(B.T.P, p); }
  function drop(B) { const T = B.T; if (!T) return; T.gen++; for (const o of [T.D, T.P, T.w]) if (o) F.brush.free(o); for (const r of T.reads) r.buf.destroy(); B.T = null; } // the trees of a brush that is no more
  const store = (B) => (B.T && B.T.P ? B.T.D : null); // the trees that stand, for the small viewport
  const close = (B) => (B.T && B.T.P && B.L.woods ? B.T.P.close : Infinity), anew = (B) => !!(B.T && B.T.P && B.T.P.far && B.T.P.anew); // how near the nearest tree stands (m). Did this picture paint the far crowns' picture
  const say = (B) => { const K = B.T && B.T.D && B.T.D.count; return K ? 'The trees: ' + K.trees + ' in view, ' + K.built[0] + ' with limbs, ' + K.built[1] + ' with branches, ' + K.built[2] + ' with twigs, ' + K.lines + ' lines, ' + K.dabs + ' dabs; growing took ' + K.ms.toFixed(2) + ' ms, ' + K.most.toFixed(2) + ' at the most. Limbs broken: ' + (B.T.broke + (B.T.fly.bend ? B.T.fly.bend.broke : 0)) : ''; };
  return { world: world, open: open, make: make, look: look, after: after, show: show, over: over, drop: drop, store: store, close: close, anew: anew, say: say };
})();
