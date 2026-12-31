// The trees in the whole game: the part that plugs into the hook (render/hook.js), and the only place that knows the forest's files. The woods stand where forestlab/woods.js plants them, forestlab/store.js grows them, forestlab/paint.js paints them,
// forestlab/limbs.js puts the wood on the plane's way into the step (particle/frame.wgsl's wod), so the plane hits what the page shows. With no grove in the page the hook flies without trees.
// - world(Wn): before the engine is made. The world says that it has wood
// - open(dev): what the land asks of the forest before its own pipelines are made
// - make(G, B): the forest beside the brush B (hook.js's: X the brush, L its land)
// - look(G, B): before the steps of a refresh: the wood on the plane's way. W.open: a flight saved before the trees came keeps a clearing round its plane (proc/main.js's boot), until it goes home
// - drop(B): the brush goes. close(B), anew(B): for the numbers
// - show(G, B, cam, way, dt): before a picture: which trees stand, what of them grows, and what the picture's painter gets. over(B, p): what hangs in front of the plane
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.grove = (function () {
  'use strict';
  const F = FBF, REACH = 420, MOST = 5000, STEP = 8; // the woods stand so many m far behind the plane and ahead of it, along the valley (as far as a tree draws: forestlab/store.js's FAR. Up to build 380 they ended 120 m behind it); the most trees at a time; m of flight between two looks at that stretch (forestlab's numbers)
  function span(St) { let a = 9, b = -9; for (let i = 0; i < St.n; i++) if ((St.fmJ[i] >> (St.forms - 1)) & 1) { a = Math.min(a, St.pos[i * 4]); b = Math.max(b, St.pos[i * 4]); } return b - a; } // the largest plane's span (m): the lanes have room for it
  function world(Wn) { const q = Wn.wood ? Wn.wood.open : null; Wn.wood = F.limbs.make(); Wn.wood.open = q; }
  function open(dev) { return F.trees.open(dev); }
  async function make(G, B) { const T = B.T = { M: null, D: null, P: null, V: null, w: B.X.woods, stood: NaN, fresh: true, fly: { ring: G.ring, C: G.C, E: G.E, L: G.Wn.wood, looked: -99, hs: 0, hv: NaN, turn: 0, far: 1, x: new Float64Array(3), v: new Float64Array(3) }, ver: NaN };
    plant(G, B); T.D = F.trees.create(B.X.R.dev, T.w, T.M, (x, y) => F.world.heightAt(G.Wn, x, y)); T.P = await F.paint.create(B.X, B.L, T.D); }
  function plant(G, B) { const T = B.T; T.V = B.L.V; T.M = F.woods.make(T.V, span(G.St), MOST); T.stood = NaN; T.fresh = true; }
  function look(G, B) { // proc/main.js's frame, before its steps
    const T = B.T, W = G.Wn.wood; if (!T || !T.D || !W) return;
    if (G.testing || !F.main.internals.flying() || T.V !== B.L.V) { if (T.flew) { T.flew = false; W.open = null; F.rocks.clear(null); W.n = 0; W.ri = Infinity; F.engine.setWood(G.E, W.f, 0); T.fly.looked = -99; } return; } T.flew = true; if (G.C.paused) return;
    if (T.ver !== G.Sx.ver) { T.ver = G.Sx.ver; const P = G.St.pos, c = G.Sx.c; let m = 0; for (let i = 0; i < G.St.n; i++) if (G.Sx.on[i]) m = Math.max(m, Math.hypot(P[i * 4] - c[0], P[i * 4 + 1] - c[1], P[i * 4 + 2] - c[2])); T.fly.far = m; } F.limbs.way(T.fly, T.D);
  }
  function show(G, B, cam, way, w, h, dt) {
    const T = B.T; if (!T || !T.D) return; if (T.V !== B.L.V) { const D = T.D; plant(G, B); D.M = T.M; D.S = T.M.V.S; D.o.S = D.S; D.known.fill(-1); D.free.forEach((a, p) => { a.length = 0; for (let i = F.trees.BLOCKS[p] - 1; i >= 0; i--) a.push(i); }); D.mc.x = D.mc.y = NaN; D.mc.at = -1; } // the world's scale changed: another valley, other woods
    const m = B.L.X.hi.s * T.V.S; if (!(Math.abs(m - T.stood) < STEP)) { if (!(Math.abs(m - T.stood) < REACH)) T.fresh = true; T.stood = m; T.M.open = G.Wn.wood.open; F.woods.stretch(T.M, m - REACH, m + REACH, T.D.drop); } F.trees.update(T.D, cam, way, w, h, dt, T.fresh ? (F.splash.on() ? 1e4 : 40) : undefined); T.fresh = false; // a place that is new gets 40 ms of growth at once: the flight has not begun yet. Under the splash it gets all that it takes
  }
  function over(B, p) { if (B.T && B.T.P && B.L.woods) F.paint.over(B.T.P, p); }
  function drop(B) { const T = B.T; if (!T) return; for (const o of [T.D, T.P, T.w]) if (o) F.brush.free(o); B.T = null; } // the trees of a brush that is no more
  const grown = (B) => !!(B.T && B.T.D) && B.T.D.count.jobs === 0; // whether the trees in view have all that their distance asks for
  const store = (B) => (B.T && B.T.P ? B.T.D : null); // the trees that stand, for the small viewport
  const close = (B) => (B.T && B.T.P && B.L.woods ? B.T.P.close : Infinity), anew = (B) => !!(B.T && B.T.P && B.T.P.far && B.T.P.anew); // how near the nearest tree stands (m). Did this picture paint the far crowns' picture
  const say = (B) => { const K = B.T && B.T.D && B.T.D.count; return K ? 'The trees: ' + K.trees + ' in view, ' + K.built[0] + ' with limbs, ' + K.built[1] + ' with branches, ' + K.built[2] + ' with twigs, ' + K.lines + ' lines, ' + Math.round(K.dabs / F.paint.THIN) + ' dabs; growing took ' + K.ms.toFixed(2) + ' ms, ' + K.most.toFixed(2) + ' at the most' : ''; };
  return { world: world, open: open, make: make, look: look, show: show, over: over, drop: drop, store: store, close: close, anew: anew, grown: grown, say: say };
})();
