// The quests' places (spec 4.7). Tony, 2026-12-31, 00:39 UTC: "We will need like a waypoint. There was one labeled plane [distance]. Remove the label "plane" / And put pips like that down for each next quest, we land within 30m to activate the scenes."
// A quest names its place, and the pip (render/waypoint.js) stands there with the distance alone. A landing within REACH of it starts the quest's scene. A pip stands only where a landing starts something.
// Today three have one: the plane in the tree (the dart's own page, dartlab/), and of the first flight (proc/first.js) the critters' stop on the road and the gas station. A new quest joins with add, and nothing else has to know of it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.quests = (function () {
  'use strict';
  const REACH = 30, L = []; // m: Tony's
  const add = (name, where) => { L.push({ name: name, where: where }); }; // where(X): { p: its place in the world, d: how far the plane is from it on the ground (m) }, or null: it is not its turn. X: the flight (proc/main.js's FX)
  const next = (X) => { for (const q of L) { const w = q.where(X); if (w) return w; } return null; };
  function open(V, s) { // the first station from s on (m of the valley's own) where the road is good to land on: straight, near level, and no tunnel and no bridge within 50 m
    const Rd = FBF.road, a = {}, b = {}, c = {}; for (let q = s; q < s + 3000; q += 10) { Rd.at(V, q - 40, a); Rd.at(V, q, b); Rd.at(V, q + 40, c); if (a.tn || b.tn || c.tn || Math.abs(a.u + c.u - 2 * b.u) > 6 || Math.abs(c.z - a.z) > 3) continue; if (!Rd.tunnels(V, q - 50, q + 50).length && !Rd.bridges(V, q - 50, q + 50).length) return q; } return s; }
  return { REACH: REACH, add: add, next: next, open: open };
})();
