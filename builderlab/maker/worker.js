// The builder's helper: it makes the plane with some of the counts of engines and measures it, off the page's own thread. The page starts three of them (page.js), each with its own sizes, so the phone's cores share the work, and a fourth for the base plane.
// In:  { do: 'make', key, L, sizes, view, quick }: make this layout. view: the size on the screen, which goes first. quick: only its shape, while the finger moves
//      { do: 'clay', key, sums, view }: the sums of the sizes that the clay follows from (layout.js's NEED), from all the helpers. With the clay come the numbers
//      { do: 'base', L, view }: the numbers of the base plane in each size
// Out: 'shape', 'sum' (what the clay needs to know), 'clay', 'numbers' (of the size on the screen), 'flies' (whether a size flies level, and whether it is too heavy at its tail for the nose to come back by itself), 'grows' (whether this plane can change its count of engines in flight), 'past' (the clay past five engines, and the most engines), 'base', 'error'
(function () {
  'use strict';
  const M = FBF.maker; let P = null, jobs = [], due = false; // P: the layout in hand
  const post = (o, move) => globalThis.postMessage(o, move || []);
  function body(E) { let q = P.q.get(E); if (!q) { q = M.body(P.o, E); P.q.set(E, q); } return q; }
  function aired(E) { const q = body(E); if (!q.vw) { M.air(q); if (!P.clay) P.sums[E] = M.sum(q); } if (P.clay && !q.clay) { q.clay = true; if (!P.set) M.load(q, P.clay); } return q; }
  function shape(E) { const St = body(E).St, n = St.n, pos = new Float32Array(n * 3), lnk = new Uint16Array(St.nS * 2), sq = new Uint16Array(St.nQ * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = St.pos[i * 4 + c];
    for (let k = 0; k < St.nS; k++) { lnk[k * 2] = St.lnk[k * 4]; lnk[k * 2 + 1] = St.lnk[k * 4 + 1]; } for (let s = 0; s < St.nQ; s++) for (let e = 0; e < 4; e++) sq[s * 4 + e] = St.sq[s * 8 + e];
    post({ is: 'shape', key: P.key, E: E, pos: pos, lnk: lnk, sq: sq, props: St.props.map((p) => p[0]), noses: body(E).props.map((p) => p.nose), wheels: Array.from(St.wheels || []) }, [pos.buffer, lnk.buffer, sq.buffer]); }
  function past() { // how far the plane goes past five engines: the clay of its outer hubs, and the most engines that it flies with in the game. With engines on two floors that is five
    const L = P.L; if (L.up && L.stack) return { outer: 0, most: 5 }; if (P.past) { P.clay = P.past.clay; return P.past.say; } const r = M.past(aired), c = P.clay.slice(0, 3).concat(r.outer), o = M.make(Object.assign({}, L, { ballast: c, most: r.most }));
    if (P.opens) { FBF.plane.game(o); r.most = FBF.grow.engines(FBF.grow.FORMS - 1); } if (P.set) P.o = o; P.clay = c; P.past = { clay: c, say: r }; return r; } // (the frame of all sizes has room for so many parts: plane.js's game)
  function run(j) {
    if (j.do === 'base') { const o = M.make(j.L); for (const E of [j.view].concat([1, 3, 5, 2, 4, 7, 9, 6, 8].filter((e) => e !== j.view))) { const n = M.numbers(M.air(M.body(o, E))); delete n.load; post(Object.assign({ is: 'base' }, n)); } return; }
    if (j.do === 'make') { if (!P || P.key !== j.key) P = { key: j.key, L: j.L, o: M.make(Object.assign({}, j.L, { ballast: [0, 0, j.L.ballast[2]] })), q: new Map(), sums: {}, clay: null, set: false, sizes: j.sizes }; // the engines on the wing stand as far ahead as on the layout before it, and most often they stay there
      if (j.sizes.includes(j.view)) jobs.push({ do: 'shape', key: j.key, E: j.view }); if (!j.quick) for (const E of j.sizes) if (FBF.layout.NEED(P.L).includes(E)) jobs.push({ do: 'sum', key: j.key, E: E }); return; }
    if (!P || P.key !== j.key) return;
    if (j.do === 'shape') shape(j.E);
    else if (j.do === 'sum') { if (!P.sums[j.E]) aired(j.E); post({ is: 'sum', key: P.key, sum: P.sums[j.E] }); } // (the sums of the plane before its clay, also when the page asks for this layout again)
    else if (j.do === 'clay') { const c = M.clay(j.sums); if (P.sizes.includes(1)) post({ is: 'clay', key: P.key, clay: c.clay, tail: c.tail }); if (c.tail) return; P.clay = c.clay; P.opens = !P.o.root || j.sums.every((q) => q.E !== 1 || q.half.flies); if (c.clay[2] !== P.o.boomNose) { P.o = M.make(Object.assign({}, P.L, { ballast: c.clay })); P.q = new Map(); P.set = true; if (P.sizes.includes(j.view)) jobs.push({ do: 'shape', key: P.key, E: j.view }); } if (P.sizes.includes(j.view)) jobs.push({ do: 'numbers', key: P.key, E: j.view }); for (const E of P.sizes) if (E < 6) jobs.push({ do: 'flies', key: P.key, E: E }); if (P.sizes.includes(1)) jobs.push({ do: 'grows', key: P.key }); if (P.sizes.includes(5)) jobs.splice(jobs.length && j.view > 5 ? 0 : jobs.length, 0, { do: 'past', key: P.key }); }
    else if (j.do === 'numbers') { const q = aired(j.E); q.num = q.num || M.numbers(q); post(Object.assign({ is: 'numbers', key: P.key }, q.num)); }
    else if (j.do === 'past') post(Object.assign({ is: 'past', key: P.key }, past()));
    else if (j.do === 'grows') post({ is: 'grows', key: P.key, ok: P.opens });
    else if (j.do === 'flies') { const q = aired(j.E), f = M.flies(q); post({ is: 'flies', key: P.key, E: j.E, ok: f.ok, use: f.use, tail: M.steady(q) < 0 }); }
  }
  function next() { due = false; const j = jobs.shift(); if (j) { try { run(j); } catch (e) { post({ is: 'error', key: j.key || '', say: String(e && e.message || e) }); } } if (jobs.length && !due) { due = true; setTimeout(next, 0); } }
  globalThis.onmessage = (e) => { const j = e.data; if (j.do === 'make') jobs = []; jobs.push(j); if (!due) { due = true; setTimeout(next, 0); } }; // a new layout: the work on the one before it stops
})();
