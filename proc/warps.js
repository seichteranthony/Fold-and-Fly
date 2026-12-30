// The warps (build 384): Tony, 2026-12-30, 20:27 UTC: "With warps to each type of river valley so I can see how they go. / And don't forget the tunnel.", and 22:53 UTC: "Put the warp in the options." They came from the valley's test page (valleylab/).
// - The Terrain tab of the options has a button for each: one of each kind of valley, the road's ramp, bridge and tunnels, and the mountain behind the start
// - A warp takes the flight on in the air at that place, in the largest whole plane that its parts make. The rest of its parts, its feathers and its wave come along (proc/main.js's warp), and a gun whose mount is not there goes back into the hand (proc/cardgame.js)
// The places are in the valley's own meters, and all numbers are Claude's
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.warps = (function () {
  'use strict';
  const F = FBF, L = [], ROW = 3, FAR = 13000; // ROW: the buttons in a row of the options. FAR: the valley's first 13 km have each kind
  // What `where` gives for the valley V:
  // - s: the station of the start
  // - up: how high it is over the floor's middle, or over the road (m)
  // - back: true: it looks up the valley
  // - to: it starts over the road, on a straight line to the road at this station
  // - on: that station is a tunnel's mouth, and the line goes on to this one inside it
  const kind = (V, name) => { F.valley.axis(V, FAR); return V.places.find((p) => p.name === name); };
  const tunnel = (V, long) => { const T = F.road.tunnels(V, 0, FAR / 2).sort((a, b) => (long ? 1 : -1) * ((b[1] - b[0]) - (a[1] - a[0])))[0]; return { s: T[0] - 34, up: long ? 3.8 : 3, to: T[0], on: T[0] + 12 }; };
  const add = (name, where) => L.push({ name: name, where: where });
  add('Farm', () => ({ s: F.valley.SITE.s, up: 22 }));
  add('Wide valley', (V) => ({ s: kind(V, 'wide').a - 10, up: 30 }));
  add('Canyon', (V) => ({ s: kind(V, 'canyon').a - 10, up: 30 }));
  add('Crevasse', (V) => ({ s: kind(V, 'crevasse').a + 20, up: 40 }));
  add('Ramp', (V) => ({ s: kind(V, 'canyon').a - 20, up: 9, to: kind(V, 'canyon').a + 30 }));
  add('Bridge', (V) => { const X = F.road.bridges(V, 0, FAR / 2)[0]; return { s: X.m - 70, up: 7, to: X.m - 20 }; });
  add('Short tunnel', (V) => tunnel(V, false));
  add('Long tunnel', (V) => tunnel(V, true));
  add('Mountain', () => ({ s: 120, up: 44, back: true }));

  function point(V, w) { // the start of the warp w in the world: its place and its heading
    const at = (s, p) => F.road.spot(V, s, 0, w.up, F.road.at(V, s, {}), p); if (w.to === undefined) { const A = F.valley.axis(V, w.s); return { x: A.x, y: A.y, z: A.z + V.S * w.up, th: A.th + (w.back ? Math.PI : 0) }; }
    const p = [0, 0, 0], q = [0, 0, 0]; if (w.on === undefined) { at(w.s, p); at(w.to, q); return { x: p[0], y: p[1], z: p[2], th: Math.atan2(q[0] - p[0], q[1] - p[1]) }; }
    at(w.to, p); at(w.on, q); const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y), d = V.S * (w.to - w.s); return { x: p[0] - x / l * d, y: p[1] - y / l * d, z: p[2], th: Math.atan2(x, y) }; // in line with the tunnel's first meters, so a plane that flies straight on goes in
  }
  const place = (V, e) => { const w = e.where(V); return { s: w.s, u: 0, h: 0, say: e.name + '.', point: (V9) => point(V9, w), way: w.on === undefined ? 0 : w.to - w.s }; }; // as a place that a flight goes on from (proc/place.js's start). way: m of its line that must be clear of trees
  function clearing(G, P) { // no tree reaches over the start, or over the straight way to a tunnel, and no rock lies there (as proc/paper.js's)
    const V = F.world.valleyOf(G.Wn.Wd), p = P.point(V), d = 0.5 * V.S * P.way, o = { x: p.x + d * Math.sin(p.th), y: p.y + d * Math.cos(p.th), r: d + 1.2 }; if (G.Wn.wood) G.Wn.wood.open = o; F.rocks.clear(o);
  }
  function go(i) { const M = F.main.internals, P = place(F.world.valleyOf(M.G.Wn.Wd), L[i]); return M.warp(P, () => clearing(M.G, P)); } // true once the flight is there, false when the game can not go now (a test runs, or the last warp is still under way)
  function attach(box, panel) { // the buttons, before the page gives them their paper (render/page.js). A press closes the panel
    const d = document; if (!box) return; const h = d.createElement('h3'); h.textContent = 'Warp'; box.append(h); let row = null;
    L.forEach((e, i) => { if (i % ROW === 0) { row = d.createElement('div'); row.className = 'seg'; box.append(row); } const b = d.createElement('button'); b.type = 'button'; b.textContent = e.name; b.onclick = () => { panel.hidden = true; go(i); }; row.append(b); });
  }
  return { L: L, point: point, place: place, clearing: clearing, go: go, attach: attach };
})();
