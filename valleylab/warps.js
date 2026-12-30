// The warps of the valley's test page (valleylab/build.py puts this module into the game's page; the live game has none of it). Tony, 2026-12-30, 20:27Z: "Make the test page / With warps to each type of river valley so I can see how they go. / And don't forget the tunnel."
// - A warp starts a new flight in the air at a place of the game's own valley, with the plane of two engines and its cabin (the smaller plane of the combat test), as the game itself goes on from a saved place (proc/place.js): so all of the game runs there
// - The page keeps nothing: the flight that the live game saved on this device stays as it is
// The places are in the valley's own meters, and all numbers are Claude's
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.warps = (function () {
  'use strict';
  const F = FBF, FORM = 2, L = []; let busy = true, box = null; // busy: no warp now: the page still opens, or a warp is under way
  // where: (V) => { s: the station, up: m over the floor's middle, or over the road, road: true: it starts over the road, on a straight line to the place `to` (a station of the road), back: true: up the valley }
  const kind = (V, name, n) => { F.valley.axis(V, 13000); return V.places.filter((p) => p.name === name)[n || 0]; };
  const tunnel = (V, long) => F.road.tunnels(V, 0, 6000).sort((a, b) => (long ? 1 : -1) * ((b[1] - b[0]) - (a[1] - a[0])))[0];
  const add = (name, where) => L.push({ name: name, where: where });
  add('Farm', () => ({ s: F.valley.SITE.s, up: 22 }));
  add('Wide valley', (V) => ({ s: kind(V, 'wide').a - 10, up: 30 }));
  add('Canyon', (V) => ({ s: kind(V, 'canyon').a - 10, up: 30 }));
  add('Crevasse', (V) => ({ s: kind(V, 'crevasse').a + 20, up: 40 }));
  add('Ramp', (V) => ({ s: kind(V, 'canyon').a - 20, up: 9, road: true, to: kind(V, 'canyon').a + 30 }));
  add('Bridge', (V) => { const X = F.road.bridges(V, 0, 6000)[0]; return { s: X.m - 70, up: 7, road: true, to: X.m - 20 }; });
  add('Short tunnel', (V) => { const T = tunnel(V, false); return { s: T[0] - 34, up: 3, road: true, to: T[0], on: T[0] + 12 }; });
  add('Long tunnel', (V) => { const T = tunnel(V, true); return { s: T[0] - 34, up: 3.8, road: true, to: T[0], on: T[0] + 12 }; });
  add('Mountain', () => ({ s: 120, up: 44, back: true }));

  function point(V, w) { // the warp's start in the world: { x, y, z, th }
    const R = F.road, S = V.S, p = [0, 0, 0], q = [0, 0, 0];
    if (w.on !== undefined) { // in line with the tunnel's first meters, so a plane that flies straight on goes in
      R.spot(V, w.to, 0, w.up, R.at(V, w.to, {}), p); R.spot(V, w.on, 0, w.up, R.at(V, w.on, {}), q); const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y), d = S * (w.to - w.s); return { x: p[0] - x / l * d, y: p[1] - y / l * d, z: p[2], th: Math.atan2(x, y) }; }
    if (w.road) { R.spot(V, w.s, 0, w.up, R.at(V, w.s, {}), p); R.spot(V, w.to, 0, w.up, R.at(V, w.to, {}), q); return { x: p[0], y: p[1], z: p[2], th: Math.atan2(q[0] - p[0], q[1] - p[1]) }; }
    const A = F.valley.axis(V, w.s); return { x: A.x, y: A.y, z: A.z + S * w.up, th: A.th + (w.back ? Math.PI : 0) };
  }
  function clearing(V, w) { // the round place in which no tree stands and no rock: round the start, and on a tunnel's straight way in. The game keeps one round the plane of a saved flight in the same way (proc/main.js's boot)
    const p = point(V, w), d = w.on === undefined ? 0 : 0.5 * V.S * (w.to - w.s); return { x: p.x + d * Math.sin(p.th), y: p.y + d * Math.cos(p.th), r: d + 1.2 }; }
  function begin(Wn, g, P) { // road: the mesh of the ground there comes while the plane still waits at home, as for the start on the road. Else a plane that starts low, far down the valley where the land lies under home's flat ground, begins inside that ground. In flight it is no start on the road: the engines run
    const o = Object.assign(F.world.valleyStart(Wn.Wd, g, point(F.world.valleyOf(Wn.Wd), P.warp)), { say: P.name + '.' }); Object.defineProperty(o, 'road', { get: () => F.main.G.K[0] === 0 }); return o; }
  const start = F.place.start; F.place.start = (Wn, g, P) => (P.warp ? begin(Wn, g, P) : start(Wn, g, P));

  async function go(i) { // the warp i of the list: a new flight there
    const M = F.main.internals, G = M.G, e = L[i]; if (busy || G.testing || G.arena || G.show || !G.E || !G.Gr) return false; busy = true; show(false);
    try {
      G.run = false; await M.idle(); if (G.Gr.form !== FORM) { M.status('Making the plane...'); await M.plant(M.GAME, FORM); G.run = false; }
      const w = e.where(F.world.valleyOf(G.Wn.Wd)); G.back = { s: w.s, u: 0, h: 0, name: e.name, warp: w }; M.starts(); // (the valley moves so that this place lies near the world's origin)
      { const o = clearing(F.world.valleyOf(G.Wn.Wd), w); if (G.Wn.wood) G.Wn.wood.open = o; F.rocks.clear(o); }
      M.fresh(); await M.summary0(); F.inputs.clear(G.I); G.I.live = true; G.C.paused = false; G.K[1] = 3; G.run = true;
      for (let n = 0; n < 240 && !(G.Wn.mesh.mode > 0); n++) await new Promise((r) => requestAnimationFrame(r)); // the ground there comes first
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); M.status('');
    } catch (q) { M.status('The warp stopped: ' + (q && q.message || q)); }
    G.run = true; busy = false; return true;
  }
  function show(on) { if (!box) return; box.list.hidden = !on; box.tap.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  function make() { // the button under Options, and its list
    const d = document, tap = d.createElement('button'), list = d.createElement('div'); tap.id = 'warp'; tap.textContent = 'Warp'; tap.disabled = true; list.id = 'warps'; list.hidden = true; d.getElementById('optBtn').after(tap); d.getElementById('ui').append(list); box = { tap: tap, list: list };
    L.forEach((e, i) => { const b = d.createElement('button'); b.textContent = e.name; b.onclick = () => go(i); list.append(b); }); tap.onclick = () => show(list.hidden);
    d.getElementById('cv').addEventListener('pointerdown', () => show(false)); show(false);
  }
  { const b = F.main.boot; F.main.boot = () => b().then((r) => { busy = false; if (box) box.tap.disabled = false; return r; }); } // the button waits until the game stands
  F.store.open = () => Promise.resolve(false); // it keeps nothing
  { const a = F.music.attach; F.music.attach = (p) => a('../' + p); } // the page lies in a folder of its own
  if (typeof document !== 'undefined' && document.getElementById && document.getElementById('optBtn') && document.getElementById('optBtn').after) make();
  return { L: L, go: go, point: point, ready: () => !busy };
})();
