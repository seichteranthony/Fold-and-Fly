// Where a flight is, kept beside its snapshot (Tony, 2026-12-26, on what a flight that resumes keeps: its season, "And time of day.  And distance down the valley, and position relative to the river center, and a check to put us above the ground if we are below somehow.").
// The snapshot holds the whole flight, and a build that changes its format cannot read it. This save holds six numbers with a version of its own, so it outlives the snapshot: the sky's time (with it the day's hour and the season, forestlab/woods.js),
// the station down the valley, how far to the side of the stream's middle, and the height over the ground. The first two places are in the valley's own meters, so they also hold at another scale of the world.
//  - A snapshot that fits comes back as it is, and only the sky's time comes from here. If its plane lies under the ground (another build's valley, say), all of the flight goes up in one piece (up, and proc/snapshot.js's lift).
//  - With no snapshot that fits, the first flight's start plane starts here in the air (start), and the flights after it at the house again (proc/main.js's valleyStarts).
//    The step's places are f32 meters, and far from the world's origin the glue breaks by itself. So for this flight the valley lies in the world with that place where the start at the house is today (shift, proc/world.js's VAL.at). Its snapshots hold that move in their own header, and Home takes it back.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.place = (function () {
  'use strict';
  const VER = 1, WORDS = 6; // the save: its version, the sky's time (s), 1 in the valley, the station, the way to the stream's left (m of the valley's own), the height over the ground (m)
  const DEEP = 0.05, CLEAR = 0.0005; // m: a plane that rests or crashes stands less than a mm in the ground, so deeper than DEEP is a fault. CLEAR: how far over it the lowest joint then stands (as proc/world.js's roadStart)
  const AHEAD = 20, SIDE = 2; // m: the start clears the ground this far ahead (5 s of flight) and to each side. Claude's numbers
  const HZ = { z: 0, kind: 0, slope: 0 };
  let last = null; // the newest place that is known: { s, u, h }, or null at the house
  function at(Wn, x, y, z) { // the world's point as a place
    const V = FBF.world.valleyOf(Wn.Wd), s = FBF.valley.station(V, x, y), A = FBF.valley.axis(V, s); return { s: s, u: ((y - A.y) * Math.sin(A.th) - (x - A.x) * Math.cos(A.th) - A.cc) / V.S, h: z - FBF.world.heightAt(Wn, x, y) };
  }
  function note(G, sky) { // the save that goes with the newest whole snapshot (G.snapNewest), from what that one holds, so the two always tell of the same flight
    const buf = G.snapNewest.buf, { k, K, m } = FBF.snapshot.where(buf), pt = FBF.snapshot.patch(buf), V = FBF.world.VAL, same = pt.scale === V.scale && pt.at[0] === V.at[0] && pt.at[1] === V.at[1]; // same: the valley lies as it did for the snapshot (Home moves it back)
    if (K[0] === 0) { if (G.K[0] === 0) last = G.back || null; } else if (K[1] === 3 && pt.mode > 0 && same && k > K[3]) { const P = at(G.Wn, m[1], m[2], m[3]); if (isFinite(P.s + P.u + P.h)) last = P; } // at home it holds no place, but for a flight that still waits to go on from one; and in the valley one from the first answer after the start
    return Float64Array.of(VER, sky, last ? 1 : 0, last ? last.s : 0, last ? last.u : 0, last ? last.h : 0).buffer;
  }
  function read(buf) { // a save back: { sky, at }, or null
    if (!buf || buf.byteLength !== 8 * WORDS) return null; const w = new Float64Array(buf); if (w[0] !== VER || !w.every(isFinite) || w[3] < FBF.valley.HEAD * FBF.valley.DS || w[3] > 1e6 || Math.abs(w[4]) > 1e4 || Math.abs(w[5]) > 1e4) return null; /* build 254: a place that no flight reaches is a fault (build 253 on Tony's phone) */ last = w[2] === 1 ? { s: w[3], u: w[4], h: w[5] } : null; return { sky: w[1], at: last };
  }
  function spot(V, P) { return FBF.valley.point(V, P.s, FBF.valley.axis(V, P.s).cc / V.S + P.u); } // the world's point of a place, with the valley's heading
  function shift(Wn, P) { // where the valley's start has to lie in the world (VAL.at) for the place P to stand where the start at the house does with the valley in its own place
    const V = FBF.world.valleyOf(Wn.Wd), p = spot(V, P), h = FBF.valley.road(V, FBF.valley.site(V).s), q = FBF.world.PATCH; return [Math.round((h.x - p.x) / q) * q + 0, Math.round((h.y - p.y) / q) * q + 0]; }
  function start(Wn, g, P) { // a cruise's start in the air at the place P, down the valley, from its start in the sky g (proc/world.js's valleyStart): as high over the ground as the flight was, and at the least VAL.h0 over the highest ground round its way, or over the tallest tree. A place with a point of its own (proc/warps.js) starts right there
    const W = FBF.world, vy = FBF.valley, V = W.valleyOf(Wn.Wd); if (P.point) return Object.assign(W.valleyStart(Wn.Wd, g, P.point(V)), { say: P.say }); const S = V.S, p = spot(V, P), sn = Math.sin(p.th), cs = Math.cos(p.th), z = (d, e) => vy.height(V, p.x + d * sn + e * cs, p.y + d * cs - e * sn, HZ).z;
    let top = -Infinity; for (let d = 0; d <= AHEAD; d += 2) for (let e = -SIDE; e <= SIDE; e += SIDE) top = Math.max(top, z(d, e));
    return Object.assign(W.valleyStart(Wn.Wd, g, { x: p.x, y: p.y, z: Math.max(z(0, 0) + P.h, top + Math.max(S * W.VAL.h0, Wn.wood ? Wn.wood.tall(S) : 0)), th: p.th }), { say: 'Touch to go on: the start plane, in the air where your flight was in the valley.' });
  }
  const NEAR = 60, RUN = 80; // m of the valley's own: how far from its tree a plane's start may lie along the road, and the take-off's way (Claude's numbers; Tony's 50 m from the tree are 100 of the valley's own at half its scale)
  function onRoad(Wn, s) { // build 383: the start on the road below a plane's tree at the station s (spec 4.2 and 5.3): the place near it from which the road goes on the straightest. At rest, as the start at the house
    const V = FBF.world.valleyOf(Wn.Wd), vy = FBF.valley, D = vy.DS, R = (q) => vy.road(V, q), bend = (q) => { let v = 0, a = R(q); for (let d = 4 * D; d <= RUN; d += 4 * D) { const b = R(q + d); v += Math.abs(Math.atan2(Math.sin(b.th - a.th), Math.cos(b.th - a.th))) + (b.kind === 2 ? 0.2 : 0) + (b.side !== a.side ? 0.2 : 0); a = b; } return v; };
    let best = s, bv = Infinity; for (let d = -NEAR; d <= NEAR; d += 2 * D) { const q = Math.max(vy.SITE.s, Math.round((s + d) / D) * D), v = bend(q) + 0.004 * Math.abs(d); if (v < bv) { bv = v; best = q; } } const r = R(best); return { s: best, u: (r.u - vy.axis(V, best).cc) / V.S, h: 0, road: true }; }
  function up(buf, G) { // how far the flight of the snapshot that just came back has to go up (m): 0, unless its plane is under the ground
    if (G.K[0] === 0) return 0; const P = FBF.snapshot.joints(buf, G.E), K = G.St.gearKind, r = FBF.PHYS.build.gear.radius; let deep = 0, most = 0;
    for (let i = 0; i < G.St.n; i++) if (G.Sx.on[i] && !G.Sx.gone[i]) { const d = FBF.world.heightAt(G.Wn, P[8 * i] + P[8 * i + 4], P[8 * i + 1] + P[8 * i + 5]) - P[8 * i + 2] - P[8 * i + 6]; deep = Math.max(deep, d); most = Math.max(most, d + (K && K[i] === 1 ? r : 0)); }
    return deep > DEEP ? most + CLEAR : 0;
  }
  return { at: at, note: note, read: read, shift: shift, start: start, onRoad: onRoad, up: up, VER: VER, DEEP: DEEP, CLEAR: CLEAR };
})();
