// The player's plane: a few numbers, and the game's own design that follows from them. The builder's page (builderlab/maker/) writes them, and its flying page (builderlab/fly/) flies them.
// The numbers of a layout, each in the unit of its handle:
//   gap    the bays of wing from one engine to the next, and from the last engine to the wing's end: so the wing's length too
//   tip    the bays of each wing end that bend up
//   lean   how far they bend up (degrees)
//   sweep  how far they bend back (degrees)
//   back   the bays of body between the wing and the tail
//   deep   the bays from the tail's front edge to its back edge
//   nose   the bays of body ahead of the wing
//   ballast [the clay in the nose, the clay in the hub of each engine on the wing] (g). The builder sets it, so the plane balances with each count of engines
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.layout = (function () {
  'use strict';
  const BASE = { gap: 6, tip: 3, lean: 15, sweep: 20, back: 3, deep: 2, nose: 8, ballast: [0, 3] }; // the game's plane
  const REACH = { gap: [5, 7, 1], tip: [2, 5, 1], lean: [0, 30, 5], sweep: [0, 35, 5], back: [2, 7, 1], deep: [1, 3, 1], nose: [6, 11, 1] }; // each number's least, most and step
  const KEY = 'fbf2.shape.layout', FLOWN = 'fbf2.shape.flown', NUMS = Object.keys(REACH);
  const stage = () => FBF.grow.GROW.stages.find((s) => s.name === 'matchstick plane');
  const key = (L) => NUMS.map((k) => L[k]).join(',');
  function entry(L) { // the numbers of the game's design (proc/grow.js) that the layout sets. The wing's first bay without a bend stands beside an engine, so the ends bend from one bay past it at most. A long body has a cone up to its tail
    const s = L.gap, b = L.ballast || BASE.ballast; return { hulls: [0, s, -s, 2 * s, -2 * s], reach: s, tips: { bays: Math.min(L.tip, s - 1), rise: L.lean, sweep: L.sweep }, tailArm: L.back, tailCone: L.back > 3 ? Math.min(3, L.back - 2) : 0, tailChord: L.deep, keel: L.nose, keelMin: L.nose, keelAhead: L.nose, noseMass: b[0] / 1000, hubMass: b[1] / 1000 }; }
  const design = (L) => Object.assign({}, stage(), entry(L));
  function good(L) { // a layout from the storage: the numbers in their reach, or null
    if (!L || typeof L !== 'object') return null; const o = {}; for (const k of NUMS) { const r = REACH[k], v = Number(L[k]); if (!(v >= r[0] && v <= r[1])) return null; o[k] = r[0] + r[2] * Math.round((v - r[0]) / r[2]); }
    const b = L.ballast; if (!Array.isArray(b) || b.length !== 2 || !b.every((x) => x >= 0 && x <= 20)) return null; o.ballast = b.map(Number); return o; }
  function read() { try { return good(JSON.parse(globalThis.localStorage.getItem(KEY) || 'null')); } catch (e) { return null; } }
  function write(L) { try { globalThis.localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e) { return false; } }
  function fly() { // on the flying page, before the game makes its plane: the layout in the storage becomes the game's plane, and the logs name it. A saved flight of another layout goes, since its parts fit that plane alone. Returns the layout, or null for the page's own plane
    const L = read(); if (!L) return null; Object.assign(stage(), entry(L)); FBF.BUILD.id = FBF.BUILD.id.replace(/A$/, 'P') + ' ' + key(L); FBF.BUILD.title = 'My plane'; if (globalThis.document) globalThis.document.title = 'My plane';
    try { const s = globalThis.localStorage, now = key(L) + '|' + L.ballast.join(','); if (s.getItem(FLOWN) !== now) { for (const k of Object.keys(s)) if (k.startsWith('fbf2.shape.flight')) s.removeItem(k); s.setItem(FLOWN, now); } } catch (e) { /* no storage: no saved flight either */ }
    return L; }
  return { BASE: BASE, REACH: REACH, NUMS: NUMS, key: key, entry: entry, design: design, read: read, write: write, fly: fly };
})();
