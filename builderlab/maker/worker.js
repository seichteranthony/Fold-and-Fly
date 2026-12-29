// The builder's helper: it makes the plane with some of the counts of engines and measures it, off the page's own thread. The page starts three of them (page.js), each with its own sizes, so the phone's cores share the work, and a fourth for the base plane.
// In:  { do: 'make', key, L, sizes, view, quick }: make this layout. view: the size on the screen, which goes first. quick: only its shape, while the finger moves
//      { do: 'clay', key, sums, view }: the sums of one, three and five engines, from all the helpers. The clay follows from them, and with it the numbers
//      { do: 'base', L, view }: the numbers of the base plane in each size
// Out: 'shape', 'sum' (what the clay needs to know), 'clay', 'numbers' (of the size on the screen), 'flies' (whether a size flies level), 'base', 'error'
(function () {
  'use strict';
  const M = FBF.maker; let P = null, jobs = [], due = false; // P: the layout in hand
  const post = (o, move) => globalThis.postMessage(o, move || []);
  function body(E) { let q = P.q.get(E); if (!q) { q = M.body(P.B, E); P.q.set(E, q); } return q; }
  function aired(E) { const q = body(E); if (!q.vw) { M.air(q); q.sum = M.sum(q); } if (P.clay && !q.clay) { q.clay = true; M.load(q, P.clay); } return q; }
  function shape(E) { const St = body(E).St, n = St.n, pos = new Float32Array(n * 3), lnk = new Uint16Array(St.nS * 2), sq = new Uint16Array(St.nQ * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = St.pos[i * 4 + c];
    for (let k = 0; k < St.nS; k++) { lnk[k * 2] = St.lnk[k * 4]; lnk[k * 2 + 1] = St.lnk[k * 4 + 1]; } for (let s = 0; s < St.nQ; s++) for (let e = 0; e < 4; e++) sq[s * 4 + e] = St.sq[s * 8 + e];
    post({ is: 'shape', key: P.key, E: E, pos: pos, lnk: lnk, sq: sq, props: St.props.map((p) => p[0]), wheels: Array.from(St.wheels || []) }, [pos.buffer, lnk.buffer, sq.buffer]); }
  function run(j) {
    if (j.do === 'base') { const B = M.make(j.L); for (const E of [j.view].concat([1, 3, 5, 2, 4].filter((e) => e !== j.view))) { const o = M.numbers(M.air(M.body(B, E))); delete o.load; post(Object.assign({ is: 'base' }, o)); } return; }
    if (j.do === 'make') { if (!P || P.key !== j.key) P = { key: j.key, B: M.make(Object.assign({}, j.L, { ballast: [0, 0] })), q: new Map(), clay: null, sizes: j.sizes };
      if (j.sizes.includes(j.view)) jobs.push({ do: 'shape', key: j.key, E: j.view }); if (!j.quick) for (const E of j.sizes) if (E % 2) jobs.push({ do: 'sum', key: j.key, E: E }); return; }
    if (!P || P.key !== j.key) return;
    if (j.do === 'shape') shape(j.E);
    else if (j.do === 'sum') post({ is: 'sum', key: P.key, sum: aired(j.E).sum });
    else if (j.do === 'clay') { const c = M.clay(j.sums); if (P.sizes.includes(1)) post({ is: 'clay', key: P.key, clay: c.clay, tail: c.tail }); if (c.tail) return; P.clay = c.clay; if (P.sizes.includes(j.view)) jobs.push({ do: 'numbers', key: P.key, E: j.view }); for (const E of P.sizes) jobs.push({ do: 'flies', key: P.key, E: E }); }
    else if (j.do === 'numbers') { const q = aired(j.E); q.num = q.num || M.numbers(q); post(Object.assign({ is: 'numbers', key: P.key }, q.num)); }
    else if (j.do === 'flies') { const f = M.flies(aired(j.E)); post({ is: 'flies', key: P.key, E: j.E, ok: f.ok, use: f.use }); }
  }
  function next() { due = false; const j = jobs.shift(); if (j) { try { run(j); } catch (e) { post({ is: 'error', key: j.key || '', say: String(e && e.message || e) }); } } if (jobs.length && !due) { due = true; setTimeout(next, 0); } }
  globalThis.onmessage = (e) => { const j = e.data; if (j.do === 'make') jobs = []; jobs.push(j); if (!due) { due = true; setTimeout(next, 0); } }; // a new layout: the work on the one before it stops
})();
