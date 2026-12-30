// The crow's shop: what lies in it, what each thing costs, and what the player can pay with. render/shop.js draws it, and proc/birds.js flies the crow.
// Tony, 2026-12-30, 11:02 UTC: "A nice picture cards and the types graphical for sale, simple cells to pay. Feathers are worth 10x paper(trade)." 11:17, on the first picture: "Confusing about payment." 11:52, on the second one: "Build it".
// - So each thing has one price, in feathers. The player taps the thing, and each cell under it shows the WHOLE price in one kind: feathers, paper, sticks, bands, or cards of his own. Nobody adds anything up
// - The offer (docs/FBF_spec.md, 13.10): three cards of the grade that he holds most of, one of his highest grade below Legendary, and a heap of sticks, of paper and of bands. It stays the same for one visit of the crow, and it takes one trade a visit (11.3)
// - Its numbers do not line up (Tony, 2026-12-29: "It wasn't desirable for the numbers to neatly align. This is an animals shop."): they come from the crow's own dice
// What a trade does to the flight goes through the input log: sticks, paper and bands as kind 21, feathers as kind 26 with x 3. The cards are the page's (proc/cardgame.js)
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.shop = (function () {
  'use strict';
  const C = FBF.cards, B = FBF.birds, RATE = 10, CUT = 1.25, SCRAP = 3, SWAY = 0.25; // RATE: the papers that a feather is worth (Tony). CUT: the crow asks a quarter more than a heap is worth, as before. SCRAP: the feathers of a Scrap card, and how much a card's price sways either way [Claude's numbers]
  const GOODS = ['sticks', 'paper', 'bands'], WAYS = ['feathers', 'paper', 'sticks', 'bands', 'cards'], HEAP = { sticks: [13, 35], paper: [17, 40], bands: [2, 7] }; // HEAP: the least of a heap, and how many counts it can have [Claude's numbers]
  const one = RATE * B.VAL.paper; // what a feather is worth, on the scale of the birds' goods (a stick 7, a paper 5, a band 35)
  const CARD = C.COUNT.slice(0, 3).reduce((a, n) => a.concat(a[a.length - 1] * n), [SCRAP]); // what a card of each grade is worth in feathers: as many times the grade before as a merge takes of it (3, 12, 96, 768)
  const all = (D) => [].concat(...['pile', 'hand', 'deck'].map((k) => D[k].map(C.allOf))).flat(), has = (D) => all(D).concat(D.on.map((o) => o.c)); // the cards that he can give, and those with the ones on the plane
  function grades(D) { const n = CARD.map(() => 0); for (const c of has(D)) if (c.rank < n.length) n[c.rank]++; const most = n.indexOf(Math.max(...n)); let top = most; for (let r = 0; r < n.length; r++) if (n[r] > 0) top = r; return [most, top]; } // the grade that he holds most of, and his highest below Legendary
  const heap = (k, n) => Math.max(1, Math.round(CUT * n * B.VAL[k] / one), Math.ceil(n * B.VAL[k] / one)); // the price of a heap: never under its worth
  function stock(seed, D) { // what this crow has: { cards: [{ c, n }], goods: [{ k, m, n }] }, n the price in feathers and m how many lie in the heap
    const r = (k) => FBF.valley.hash2(seed, k, 77), box = C.make(), [most, top] = grades(D), cards = []; let k = 40; const dice = () => r(k++);
    for (const q of [most, most, most, top]) { let kind = '', i = 0; do kind = C.any(q, dice); while (cards.some((e) => e.c.kind === kind && e.c.rank === q) && ++i < 60); cards.push({ c: C.card(box, kind, q, dice), n: Math.max(1, Math.round(CARD[q] * (1 - SWAY + 2 * SWAY * r(20 + cards.length)))) }); } // four different ones
    return { cards: cards, goods: GOODS.map((g, i) => { const m = HEAP[g][0] + Math.floor(HEAP[g][1] * r(1 + i)); return { k: g, m: m, n: heap(g, m) }; }) }; }
  const cost = (way, n) => (way === 'feathers' ? n : way === 'cards' ? 0 : Math.ceil(n * one / B.VAL[way])); // a price of n feathers in another kind
  function gives(it, D) { // the player's cards that pay for the thing it, as the choices that he goes through: one card of its own grade for a card, and Scrap cards for a heap. A burn card and one of the very same kind are none, and a card with a bonus comes last
    const r = it.c ? it.c.rank : 0, m = it.c ? 1 : Math.max(1, Math.round(it.n / SCRAP)), L = all(D).filter((c) => c.rank === r && !c.burn && !(it.c && it.c.kind === c.kind)), n = {}; for (const c of L) n[c.kind] = (n[c.kind] || 0) + 1;
    L.sort((a, b) => (a.lives || 0) + (a.pens || 0) - (b.lives || 0) - (b.pens || 0) || n[b.kind] - n[a.kind] || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : a.id - b.id)); const kinds = L.map((c) => c.kind).filter((k, i, a) => a.indexOf(k) === i);
    return { m: m, of: L.length, sets: L.length < m ? [] : kinds.map((k) => L.filter((c) => c.kind === k).concat(L.filter((c) => c.kind !== k)).slice(0, m)) }; }
  function ways(it, have, D) { // the cells for the thing it: { way, n: the whole price, of: how many he has, ok, sets }. A heap is not paid with its own kind
    return WAYS.filter((w) => w !== it.k).map((w) => { if (w === 'cards') { const g = gives(it, D); return { way: w, n: g.m, of: g.of, ok: g.sets.length > 0, sets: g.sets }; } const n = cost(w, it.n); return { way: w, n: n, of: have[w], ok: have[w] >= n }; }); }
  function buy(W, it, q, cards, keep) { // he pays the whole price q (one of ways) for the thing it. cards: those that go when he pays with cards. keep: the feathers that go last, the ones he wants on his plane (proc/opts.js's plume). What goes through the log
    const g = { sticks: 0, paper: 0, bands: 0 }; if (it.k) g[it.k] += it.m; if (q.way in g) g[q.way] -= q.n; if (GOODS.some((k) => g[k] !== 0)) W.push(21, g.sticks, g.paper, g.bands); if (q.way === 'feathers') W.push(26, 3, q.n, keep || 0); if (it.c || q.way === 'cards') FBF.cardgame.swap(q.way === 'cards' ? cards : [], it.c || null); return g; }
  return { RATE: RATE, CUT: CUT, SCRAP: SCRAP, SWAY: SWAY, HEAP: HEAP, GOODS: GOODS, WAYS: WAYS, CARD: CARD, all: all, grades: grades, heap: heap, stock: stock, cost: cost, gives: gives, ways: ways, buy: buy };
})();
