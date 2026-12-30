// The player's plane: a few numbers, and the game's own design that follows from them. The builder's page (builderlab/maker/) writes them, and its flying page (builderlab/fly/) flies them.
// The numbers of a layout, each in the unit of its handle:
//   gap    the bays of wing from one engine to the next, and from the last engine to the wing's end: so the wing's length too
//   tip    the bays of each wing end that bend up
//   lean   how far they bend up (degrees)
//   sweep  how far they bend back (degrees)
//   back   the bays of body between the wing and the tail
//   deep   the bays from the tail's front edge to its back edge
//   nose   the bays of body ahead of the wing
//   cabin  the bays of cabin ahead of the wing, with a window in each but the first and the last one. It ends a bay behind the nose at the latest
//   root   how far the whole wing goes back from the middle on (degrees)
//   up     how high the second wing stands over the first one (bays): 0 none, or 2 to 4
//   set    how far the second wing stands ahead of the first one (bays; under 0: behind it)
//   over   how far each end of the second wing stands out past the first one's (bays; under 0: it is shorter)
//   stack  1: the engines stand on two floors, half of them on the second wing
//   size   the count of engines on the builder's screen, and grows: whether the spider can build this plane bigger in flight (plane.js). One that cannot grow flies with the engines of size
//   ballast [the clay in the nose with one engine (g), the clay in the hub of each engine on a wing (g), how far those engines stand ahead of the wing (bays), how much more clay the hubs of the sixth engine and the ones after it have (g)]. The builder sets it, so the plane balances with each count of engines
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.layout = (function () {
  'use strict';
  const BASE = { gap: 6, tip: 3, lean: 15, sweep: 20, back: 3, deep: 2, nose: 8, cabin: 5, root: 0, up: 0, set: 0, over: 0, stack: 0, ballast: [0, 3, 2, 3] }; // the game's plane
  const REACH = { gap: [5, 7, 1], tip: [2, 5, 1], lean: [0, 30, 5], sweep: [0, 35, 5], back: [2, 7, 1], deep: [1, 3, 1], nose: [6, 11, 1], cabin: [3, 7, 1], root: [0, 25, 5], up: [0, 4, 1], set: [-2, 1, 1], over: [-3, 1, 1], stack: [0, 1, 1] }; // each number's least, most and step
  const KEY = 'fbf2.shape.layout', FLOWN = 'fbf2.shape.flown', NUMS = Object.keys(REACH);
  const stage = () => FBF.grow.GROW.stages.find((s) => s.name === 'matchstick plane');
  const TWO = ['set', 'over', 'stack'], num = (L, k) => (L[k] === undefined || (!L.up && TWO.includes(k)) ? BASE[k] : L[k]); // TWO: what only a plane with a second wing has
  const key = (L) => NUMS.map((k) => num(L, k)).join(','), snap = (k, v, f) => (k === 'up' && v === 1 ? (f > 1 ? 2 : 0) : v); // (a second wing one bay up would touch the first one)
  const most = (L, k) => (k === 'cabin' ? Math.min(REACH.cabin[1], L.nose - 1) : k === 'tip' ? Math.min(REACH.tip[1], L.gap - 1) : REACH[k][1]), at = (L, k) => Math.min(num(L, k), most(L, k)), room = (L) => at(L, 'cabin'); // most: how far a number goes on this plane. at: the number as the plane has it. room: the cabin's own length
  function next(L, k, w) { // the plane one step farther along the number k (w: 1 more, -1 less), or null where the number ends
    const r = REACH[k], v = at(L, k) + w * r[2], u = snap(k, v, w > 0 ? 2 : 0); return v < r[0] || v > most(L, k) ? null : Object.assign({}, L, { [k]: u }); }
  const SIZES = 9; // the most engines of a plane that grows in flight, where the frame has room for them (plane.js's game)
  const NEED = (L) => (L.up && L.stack ? [1, 4, 5] : [1, 3, 5]); // the sizes that are the heaviest at their tails: the builder's clay follows from them
  function entry(L) { // the numbers of the game's design (proc/grow.js) that the layout sets. The wing's first bay without a bend stands beside an engine, so the ends bend from one bay past it at most. A long body has a cone up to its tail
    const s = L.gap, b = L.ballast || BASE.ballast; return { hulls: [0, s, -s, 2 * s, -2 * s], reach: s, tips: { bays: at(L, 'tip'), rise: L.lean, sweep: L.sweep }, tailArm: L.back, tailCone: L.back > 3 ? Math.min(3, L.back - 2) : 0, tailChord: L.deep, keel: L.nose, keelMin: L.nose, keelAhead: L.nose, noseMass: b[0] / 1000, hubMass: b[1] / 1000, outerMass: (b[3] || 0) / 1000, boomNose: b[2] || BASE.ballast[2], root: num(L, 'root'), up: num(L, 'up'), ahead2: num(L, 'set'), over: num(L, 'over'), stack: num(L, 'stack'), crew: { ahead: room(L), windows: [1, room(L) - 1] }, size: L.size || 1, grows: L.grows !== false, most: L.most || SIZES }; }
  const design = (L) => Object.assign({}, stage(), entry(L));
  function good(L) { // a layout from the storage: the numbers in their reach, or null
    if (!L || typeof L !== 'object') return null; const o = {}; for (const k of NUMS) { const r = REACH[k], v = Number(num(L, k)); if (!(v >= r[0] && v <= r[1])) return null; o[k] = snap(k, r[0] + r[2] * Math.round((v - r[0]) / r[2])); }
    const b = L.ballast; if (!Array.isArray(b) || b.length < 2 || b.length > 4 || !b.every((x) => x >= 0 && x <= 20)) return null; o.ballast = [Number(b[0]), Number(b[1]), Number(b[2]) || BASE.ballast[2], Number(b[3]) || 0]; const n = (v, d) => Math.max(1, Math.min(SIZES, Math.round(Number(v) || d))); o.size = n(L.size, 1); if (L.most) o.most = n(L.most, 5); o.grows = L.grows !== false; return o; }
  function read() { try { return good(JSON.parse(globalThis.localStorage.getItem(KEY) || 'null')); } catch (e) { return null; } }
  function write(L) { try { globalThis.localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e) { return false; } }
  const WAYS = ['tip', 'lean', 'sweep', 'root'], SLIDES = ['back', 'deep', 'nose', 'cabin', 'gap', 'up', 'set', 'over'], TURN = 'fbf2.shape.turn', mark = (L) => key(L) + '|' + L.ballast.join(',') + (L.grows ? '' : '|' + L.size); // WAYS: the numbers that a plane can change in flight (reshape.js): how its wing bends. SLIDES: the ones that it changes in flight with a slide (refit.js): its tail, its nose, its cabin, its wing's length and its second wing. mark: the name of a plane in the storage
  function named(m) { try { const [a, b, c] = m.split('|'), v = a.split(','), o = {}; if (c || v.length !== NUMS.length) return null; NUMS.forEach((k, i) => { o[k] = Number(v[i]); }); o.ballast = b.split(',').map(Number); return good(o); } catch (e) { return null; } } // the plane of such a name, or null (one that does not grow)
  function bends(A, L) { return !!A && !!L && A.grows && L.grows && key(A) !== key(L) && NUMS.every((k) => WAYS.includes(k) || SLIDES.includes(k) || k === 'stack' || num(A, k) === num(L, k)); } // does a flight go on when the plane A becomes L
  const floors = (A, L) => num(A, 'stack') !== num(L, 'stack'); // do the engines stand on other floors. With one or two of them a plane does not feel that. With more its bodies stand at other places, and then a new flight starts (reshape.js's look)
  const flight = (s) => Object.keys(s).filter((k) => k.startsWith('fbf2.shape.flight'));
  function before() { try { const s = globalThis.localStorage; return flight(s).length ? named(s.getItem(FLOWN) || '') : null; } catch (e) { return null; } } // the plane of the flight in the storage, or null
  function anew(s) { s.removeItem(TURN); for (const k of flight(s)) s.removeItem(k); } // the flight in the storage goes: its parts fit another plane
  function fly() { // on the flying page, before the game makes its plane: the layout in the storage becomes the game's plane, and the logs name it. A saved flight of another layout goes, since its parts fit that plane alone. Where bends says so, the flight stays, and the spider changes the plane as it flies (turn, for reshape.js). Returns the layout, or null for the page's own plane
    const L = read(); if (!L) return null; api.now = L; Object.assign(stage(), entry(L)); FBF.BUILD.id = FBF.BUILD.id.replace(/A$/, 'P') + ' ' + key(L); FBF.BUILD.title = 'My plane'; if (globalThis.document) globalThis.document.title = 'My plane';
    try { const s = globalThis.localStorage, now = mark(L), was = s.getItem(FLOWN), A = before(); let t = JSON.parse(s.getItem(TURN) || 'null'); if (was !== now) { t = bends(A, L) ? { a: was, b: now, old: true, form: -1, ranks: 0, log: [], end: -1, sets: 0, flips: [] } : null; if (t) s.setItem(TURN, JSON.stringify(t)); else anew(s); s.setItem(FLOWN, now); }
      if (t && t.b === now) { t.from = named(t.a); if (t.from && Array.isArray(t.log)) api.turn = t; } } catch (e) { /* no storage: no saved flight either */ }
    return L; }
  const api = { now: null, turn: null, stage: stage, SLIDES: SLIDES, WAYS: WAYS, bends: bends, floors: floors, anew: anew, before: before, NEED: NEED, snap: snap, most: most, at: at, next: next, room: room, TWO: TWO, BASE: BASE, REACH: REACH, NUMS: NUMS, key: key, entry: entry, design: design, read: read, write: write, fly: fly };
  return api;
})();
