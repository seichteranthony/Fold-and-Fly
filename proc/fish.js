// Go fish round the campfire (spec 13.12): the rules of the game alone. render/fishview.js draws it, and proc/main.js says when it may begin.
// Tony, 2026-12-31, 14:05 UTC: "Next we are playing go fish with all the weapon cards on the campfire wait." 15:27: "It's fast cards. 2 of a kind wins a set. The winner is whoever has the most sets when you take off. The pool is alll weapons not the current deck. This is how you see what might be out there.
// Rarities apply for draws but for the purpose of this game, card levels are ignored and any of a type can merge with itself at any level. Higher level cards break ties. Basically on a paid tie, whovevers' pairs makes more points worth by card levels inside. This is for fun, around the campfire, while we admire the plane coming slowly back together after a bad crash.
// 17:34, on when: "Just put the button on any time the campfire is up and the engines are off.l. The game and night end when the engines are turned on." (Build 411 showed the button only while the repair took 2 more minutes, his first rule, so it hardly ever came.)
// So it has cards of its own: nothing goes into the player's deck or out of it, and nothing is saved.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.fish = (function () {
  'use strict';
  const C = FBF.cards, GF = { hand: 5, pairs: 26, seats: 3, recall: { pip: 0.75, ants: 0.7, sister: 0.65, chris: 0.6, harold: 0.5, gerald: 0.5, remy: 0.5, lenny: 0.1 } };
  // Claude's numbers. hand: the cards that each one is dealt, and draws again with an empty hand. pairs: how many pairs a pack holds. seats: so many critters play, so his turn comes round fast, and the others look on. recall: how often each one remembers who asked for a card that he holds himself. Pip is the bookmaker, and a hundred ants forget little
  const YOU = 'you';
  // ---- the pack. Each kind of card comes in twos, so no card is left without a mate. The kind is rolled as a matchbox rolls it, and so is the level of each of the two
  // Nothing here knows a card by name, so a new one is in the pack from the build that adds it (Tony, 2026-12-31, 18:13: "Assure that this will work with the rest of the weapons as we add them. Also add the grapple cards too."; test/unit_fish.js adds some of each sort)
  const lot = (r) => Object.keys(C.KINDS).filter((k) => { const K = C.KINDS[k]; return K.sizes[r] && !K.tow && !(r === 0 && C.LOOSE.includes(k)); }); // the cards of a level that share the guns' place in the pack: the guns of the matchboxes, and all that no matchbox has, such as the fighters' own guns. They are weapons as well. The grapples have a place of their own there, as in a matchbox, and so have the tricks (LOOSE)
  function level(kind, dice) { const L = C.KINDS[kind].sizes.map((z, r) => (z ? r : -1)).filter((r) => r >= 0); let i = 0; while (i + 1 < L.length && dice() < C.chance(L[i])) i++; return L[i]; }
  function two(D, dice) { let a = C.roll(D, dice); const r = a.rank, L = lot(r), tow = !!C.KINDS[a.kind].tow; if (C.sizeOf(a).gun && L.length && (!tow || (!L.some((k) => !C.KINDS[k].own && C.KINDS[k].sizes[r].gun) && dice() * (L.length + 1) >= 1))) a = C.card(D, L[Math.min(L.length - 1, Math.floor(L.length * dice()))], r, dice); return [a, C.card(D, a.kind, level(a.kind, dice), dice)]; } // (at a level where a matchbox has grapples alone, they are one card among those that it has not)
  const mix = (L, dice) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor((i + 1) * dice()), c = L[i]; L[i] = L[j]; L[j] = c; } return L; };
  function pack(G) { const L = []; for (let i = 0; i < GF.pairs; i++) L.push(...two(G.D, G.dice)); G.pool = mix(L, G.dice); G.packs++; }
  // ---- the table
  const seat = (id) => ({ id: id, hand: [], sets: [], shown: new Set(), vain: new Map(), took: 0 }); // shown: the kinds that he asked for, so all know that he holds them. vain: whom he asked for what in vain, until that one takes a card (took: how many he took)
  function deal(ids, dice) { const G = { D: C.make(), dice: dice, pool: [], packs: 0, seats: [YOU, ...ids].map(seat), at: 0, turns: 0 }; pack(G); for (const s of G.seats) refill(G, s); return G; } // the player begins
  const who = (G, id) => G.seats.find((s) => s.id === id) || null;
  function join(G, id) { if (who(G, id)) return null; const s = seat(id); G.seats.push(s); refill(G, s); return s; } // a critter who came to the fire later
  function top(G) { if (!G.pool.length) pack(G); return G.pool.pop(); } // the pool's top card. An empty pool gets a new pack
  function refill(G, s) { for (let n = 0; n < 99 && s.hand.length < GF.hand; n++) { const c = top(G); if (s.hand.some((q) => q.kind === c.kind)) G.pool.unshift(c); else { s.hand.push(c); s.took++; } } } // the deal, and an empty hand again: all of different kinds, so nobody wins a set by it. A card that he has already goes under the pool
  function lay(s, c) { // the card c comes to him. With its mate in his hand he lays both down. Returns the two, or null
    s.took++; const m = s.hand.find((q) => q.kind === c.kind); if (!m) { s.hand.push(c); return null; } s.hand.splice(s.hand.indexOf(m), 1); s.shown.delete(c.kind); const p = [m, c]; s.sets.push(p); return p; }
  // ---- a turn: a asks b for a card of a kind that he holds himself. Returns { a, b, kind, got: the card that b gave, drew: the card that he fished, pair: the set that he laid down, again: he has another go }, or null when he may not ask that
  function ask(G, a, b, kind) {
    const A = who(G, a), B = who(G, b); if (!A || !B || A === B || G.seats[G.at] !== A || !A.hand.some((c) => c.kind === kind)) return null; const e = { a: a, b: b, kind: kind, got: null, drew: null, pair: null, again: false }, c = B.hand.find((q) => q.kind === kind); G.turns++;
    if (c) { B.hand.splice(B.hand.indexOf(c), 1); B.shown.delete(kind); e.got = c; e.pair = lay(A, c); e.again = true; } else { A.shown.add(kind); A.vain.set(b + ' ' + kind, B.took); e.drew = top(G); e.pair = lay(A, e.drew); e.again = e.drew.kind === kind; } // (who fishes the very card that he asked for goes on, as in any go fish)
    for (const s of [A, B]) if (!s.hand.length) refill(G, s); return e; }
  function pass(G, here) { // the next one's turn: of those who sit at the fire (here), and the player
    for (let i = 0; i < G.seats.length; i++) { G.at = (G.at + 1) % G.seats.length; const id = G.seats[G.at].id; if (id === YOU || here.includes(id)) break; } return G.seats[G.at].id; }
  function think(G, id, here) { // whom a critter asks, and for what: one of whom he remembers that he holds it, or else anyone for any card, but not again what he asked in vain
    const s = who(G, id), O = G.seats.filter((o) => o !== s && o.hand.length && (o.id === YOU || here.includes(o.id))), dice = G.dice, any = (L) => L[Math.min(L.length - 1, Math.floor(L.length * dice()))]; if (!s || !O.length || !s.hand.length) return null;
    const all = O.flatMap((o) => s.hand.map((c) => ({ b: o.id, kind: c.kind, knows: o.shown.has(c.kind), old: s.vain.get(o.id + ' ' + c.kind) === o.took }))), sure = all.filter((q) => q.knows), fresh = all.filter((q) => !q.old);
    return sure.length && dice() < (GF.recall[id] || 0.5) ? any(sure) : any(fresh.length ? fresh : all); }
  // ---- who wins: the most sets, and with as many the better cards in them: 1 point for a Scrap card up to 5 for a Legendary one
  const points = (s) => s.sets.reduce((n, p) => n + p.reduce((m, c) => m + c.rank + 1, 0), 0);
  function table(G) { return G.seats.map((s) => ({ id: s.id, sets: s.sets.length, points: points(s) })).sort((a, b) => b.sets - a.sets || b.points - a.points); }
  function best(G) { const T = table(G), t = T[0]; if (!t || !t.sets) return null; const L = T.filter((q) => q.sets === t.sets && q.points === t.points); return { ids: L.map((q) => q.id), sets: t.sets, points: t.points, close: L.length === 1 && T.length > 1 && T[1].sets === t.sets }; } // the one who leads, or those who do. close: only the levels tell him from the next one
  // ---- the critters who play: when more sit at the fire than play, others in each game, and with others between them, so that each one's cards have room. L: [who, the way that he sits in]
  function pick(L, dice) { const S = L.slice().sort((a, b) => a[1] - b[1]), n = S.length, m = GF.seats; if (n <= m) return S.map((q) => q[0]); const o = Math.floor(n * dice()) % n; return Array.from({ length: m }, (_, i) => (o + Math.floor(i * n / m)) % n).sort((a, b) => a - b).map((i) => S[i][0]); }
  return { GF: GF, YOU: YOU, deal: deal, join: join, who: who, ask: ask, pass: pass, think: think, points: points, table: table, best: best, pick: pick, lot: lot, two: two, level: level };
})();
