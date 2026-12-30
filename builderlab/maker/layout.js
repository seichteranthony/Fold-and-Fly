// The player's plane: a few numbers, and the game's own design that follows from them. The builder's page (builderlab/maker/) writes them, and its flying page (builderlab/fly/) flies them.
// The numbers of a layout, each in the unit of its handle:
//   end    the bays of wing from the last engine to the wing's end. With one engine this is half of the wing
//   gap    the bays of wing from one engine to the next
//   tip    the bays of each wing end that bend up
//   lean   how far they bend up (degrees)
//   sweep  how far they bend back (degrees)
//   back   the bays of body between the wing and the tail
//   deep   the bays from the tail's front edge to its back edge
//   nose   the bays of body ahead of the wing
//   cabin  the bays of cabin ahead of the wing, with a window in each but the first and the last one. It ends a bay behind the nose at the latest
//   root   how far the whole wing goes back from the middle on (degrees)
//   ballast [the clay in the nose with one engine (g), the clay in the hub of each engine on a wing (g), how far those engines stand ahead of the wing (bays)]. The builder sets it, so the plane balances with each count of engines
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.layout = (function () {
  'use strict';
  const BASE = { end: 6, gap: 6, tip: 3, lean: 15, sweep: 20, back: 3, deep: 2, nose: 8, cabin: 5, root: 0, ballast: [0, 3, 2] }; // the game's plane
  const REACH = { end: [4, 12, 1], gap: [4, 9, 1], tip: [2, 8, 1], lean: [0, 40, 5], sweep: [0, 45, 5], back: [1, 9, 1], deep: [1, 4, 1], nose: [5, 13, 1], cabin: [3, 9, 1], root: [-15, 35, 5] }; // each number's least, most and step. gap: from 4 bays on the props of two engines do not touch. root: below 0 the wing points ahead. lean: from 45 degrees on the game takes paper for a wall, in its picture and in its air (proc/lattice.js and proc/frame.js: 0.7)
  const KEY = 'fbf2.shape.layout', FLOWN = 'fbf2.shape.flown', COUNT = 'fbf2.shape.count', NUMS = Object.keys(REACH);
  const stage = () => FBF.grow.GROW.stages.find((s) => s.name === 'matchstick plane');
  const num = (L, k) => (L[k] === undefined ? BASE[k] : L[k]), key = (L) => NUMS.map((k) => num(L, k)).join(',');
  const most = (L, k) => (k === 'cabin' ? Math.min(REACH.cabin[1], L.nose - 1) : k === 'tip' ? Math.min(REACH.tip[1], num(L, 'end') - 1) : REACH[k][1]), at = (L, k) => Math.min(num(L, k), most(L, k)), room = (L) => at(L, 'cabin'); // most: how far a number goes on this plane. at: the number as the plane has it. room: the cabin's own length
  function next(L, k, w) { // the plane one step farther along the number k (w: 1 more, -1 less), or null where the number ends
    const r = REACH[k], v = at(L, k) + w * r[2]; return v < r[0] || v > most(L, k) ? null : Object.assign({}, L, { [k]: v }); }
  const SIZES = 5; // each design is one plane in all these sizes: from 1 engine to 5 (Tony, 2026-12-30: "it should always be designing an all sizes plane." and "we should just cool it at 5 and stretch the limits of what we can do with that")
  const NEED = [1, 3, 5]; // the sizes that are the heaviest at their tails: the builder's clay follows from them
  function entry(L) { // the numbers of the game's design (proc/grow.js) that the layout sets. The first bay beside an engine has no bend, so the ends bend from one bay past it at most. A long body has a cone up to its tail
    const s = L.gap, b = L.ballast || BASE.ballast; return { hulls: [0, s, -s, 2 * s, -2 * s], reach: s, end: num(L, 'end'), tips: { bays: at(L, 'tip'), rise: L.lean, sweep: L.sweep }, tailArm: L.back, tailCone: L.back > 3 ? Math.min(3, L.back - 2) : 0, tailChord: L.deep, keel: L.nose, keelMin: L.nose, keelAhead: L.nose, noseMass: b[0] / 1000, hubMass: b[1] / 1000, boomNose: b[2] || BASE.ballast[2], root: num(L, 'root'), crew: { ahead: room(L), windows: [1, room(L) - 1] } }; }
  const design = (L) => Object.assign({}, stage(), entry(L));
  function good(L) { // a layout from the storage, or null. A number past its reach comes back to its end, since the reach changes now and then
    if (!L || typeof L !== 'object') return null; if (L.end === undefined) L = Object.assign({}, L, { end: L.gap }); /* (until 2026-12-30 one number was both the wing's end and the gap between the engines) */ const o = {}; for (const k of NUMS) { const r = REACH[k], v = Number(num(L, k)); if (!isFinite(v)) return null; o[k] = Math.max(r[0], Math.min(r[1], r[0] + r[2] * Math.round((v - r[0]) / r[2]))); }
    const b = L.up ? BASE.ballast : L.ballast; /* (until 2026-12-30 the page kept planes with a second wing (up), and planes that fly with one count of engines (grows: false). The first come back with one wing, and the builder looks at both again. The flying page cannot do that, so it takes the game's plane: read's flies) */ if (!Array.isArray(b) || b.length < 2 || !b.every((x) => x >= 0 && x <= 20)) return null; o.ballast = [Number(b[0]), Number(b[1]), Number(b[2]) || BASE.ballast[2]]; return o; }
  function read(flies) { try { const L = JSON.parse(globalThis.localStorage.getItem(KEY) || 'null'); return good(flies && L && (L.up || L.grows === false) ? BASE : L); } catch (e) { return null; } }
  function write(L) { try { globalThis.localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e) { return false; } }
  function count(n, has) { try { const s = globalThis.localStorage; if (n) s.setItem(COUNT, n + (has ? ' fly' : '')); const v = parseInt(s.getItem(COUNT), 10); return v >= 1 && v <= SIZES ? v : 0; } catch (e) { return 0; } } // the count of engines on the builder's screen when the player goes to fly (n), and once the flight has that many, the count that it has (has: begin.js). 0: none yet
  function asks() { try { return /^\d+$/.test(globalThis.localStorage.getItem(COUNT) || ''); } catch (e) { return false; } } // does the flight still have to reach that count
  const WAYS = ['tip', 'lean', 'sweep', 'root'], SLIDES = ['back', 'deep', 'nose', 'cabin', 'gap', 'end'], TURN = 'fbf2.shape.turn', mark = (L) => key(L) + '|' + L.ballast.join(','); // WAYS: the numbers that a plane can change in flight (reshape.js): how its wing bends. SLIDES: the ones that it changes in flight with a slide (refit.js): its tail, its nose, its cabin, the way between its engines and its wing's ends. mark: the name of a plane in the storage
  function named(m) { try { const [a, b, c] = m.split('|'), v = a.split(','), o = {}; if (c || v.length !== NUMS.length) return null; NUMS.forEach((k, i) => { o[k] = Number(v[i]); }); o.ballast = b.split(',').map(Number); return good(o); } catch (e) { return null; } } // the plane of such a name, or null
  function bends(A, L) { return !!A && !!L && key(A) !== key(L) && NUMS.every((k) => WAYS.includes(k) || SLIDES.includes(k) || num(A, k) === num(L, k)); } // does a flight go on when the plane A becomes L
  const flight = (s) => Object.keys(s).filter((k) => k.startsWith('fbf2.shape.flight'));
  function before() { try { const s = globalThis.localStorage; return flight(s).length ? named(s.getItem(FLOWN) || '') : null; } catch (e) { return null; } } // the plane of the flight in the storage, or null
  function fly() { // on the flying page, before the game makes its plane: the layout in the storage becomes the game's plane, and the logs name it. A saved flight of another layout goes, since its parts fit that plane alone. Where bends says so, the flight stays, and the spider changes the plane as it flies (turn, for reshape.js). Returns the layout, or null for the page's own plane
    const L = read(true); if (!L) return null; api.now = L; Object.assign(stage(), entry(L)); FBF.BUILD.id = FBF.BUILD.id.replace(/A$/, 'P') + ' ' + key(L); FBF.BUILD.title = 'My plane'; if (globalThis.document) globalThis.document.title = 'My plane';
    try { const s = globalThis.localStorage, now = mark(L), was = s.getItem(FLOWN), A = before(); let t = JSON.parse(s.getItem(TURN) || 'null'); if (was !== now) { t = bends(A, L) ? { a: was, b: now, old: true, form: -1, ranks: 0, log: [], end: -1, sets: 0, flips: [] } : null; if (t) s.setItem(TURN, JSON.stringify(t)); else { s.removeItem(TURN); for (const k of flight(s)) s.removeItem(k); } s.setItem(FLOWN, now); }
      if (t && t.b === now) { t.from = named(t.a); if (t.from && Array.isArray(t.log)) api.turn = t; } } catch (e) { /* no storage: no saved flight either */ }
    return L; }
  const api = { now: null, turn: null, stage: stage, SLIDES: SLIDES, WAYS: WAYS, bends: bends, before: before, NEED: NEED, SIZES: SIZES, count: count, asks: asks, most: most, at: at, next: next, room: room, BASE: BASE, REACH: REACH, NUMS: NUMS, key: key, entry: entry, design: design, read: read, write: write, fly: fly };
  return api;
})();
