// The painter's steps. Tony, 2026-12-25, 19:26: "Remember we are sposed to do a bunch of steps and see ham uch we get drawn, not bog down. Then it's all priorities." and, on the order below, 19:27: "Yes, that order".
// So the painter works in small steps, by priority, and stops when the picture's time is up. What it painted stays, and the next picture adds more. A busy moment shows less detail, and it never slows the game.
// A step has a price: the GPU ms that it took on Tony's phone (Galaxy S20 Ultra, 1080 x 2033, brush lab 8 and forest lab 5). The GPU's own clock then says how much a price is worth here (rate), so another phone, another size of picture or a hot day needs no other table.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.steps = (function () {
  'use strict';
  const ORDER = [ // [the step, its price, whose it is]. Tony's order. The prices are Claude's reading of his phone's runs
    ['plane', 2.1, 1], // its strokes, props and shadow, in every picture (with the empty picture's own time)
    ['ground', 0.7, 2], ['limb', 0.04, 2], // what the plane can hit: the land's paint that is there already, laid at its place, and a page of 32 lines of the trunks, limbs and branches
    ['line', 0.025, 3], // 10 rows of the land's lines (cliffs, river, road)
    ['wash', 0.35, 4], ['far', 0.003, 4], ['crown', 0.14, 4], // a strip of the washes, a far tree, and 16 of the large dabs of paint that make a near crown
    ['dots', 0.45, 5], ['set', 0.12, 5], ['twig', 0.01, 5], ['leaf', 0.015, 5], ['sky', 0.35, 5] // the stipple's points that are there, a quarter of them worked out anew, a page of 32 lines of twigs and roots, 16 dabs of leaves or petals, and a strip of the sky
  ];
  const PRICE = {}, NAMES = ORDER.map((o) => o[0]); for (const [k, p] of ORDER) PRICE[k] = p;
  const TIME = 5; // ms of the GPU for one picture (Claude's number: the game's physics needs the most of a refresh)
  const LATE = 0.022; // s between two pictures from which one is late (the target is 60 a second: docs/Airship_Perf_Spec_v1_0.md)
  const zero = () => { const o = {}; for (const k of NAMES) o[k] = 0; return o; };
  function make() { return { time: TIME, rate: 1, left: 0, spent: 0, free: false, late: 0, slow: 1, turn: 0, go: true, got: zero(), asked: zero(), share: {}, n: 0 }; } // free: no limit (Measure's ladder). slow: under 1, the painting of a new place adds steps only in that share of the pictures (go), so an eye can follow it: the lab's Time slider sets it
  function begin(S) { S.left = S.free ? 1e9 : S.time / S.rate + Math.max(-2, Math.min(0.35, S.left < 1e8 ? S.left : 0)); S.spent = 0; S.n++; S.turn += S.free ? 1 : S.slow; S.go = S.turn >= 1; if (S.go) S.turn = S.slow < 1 && !S.free ? S.turn - 1 : 0; for (const k of NAMES) { S.got[k] = 0; S.asked[k] = 0; } } // what the picture before had left over, too little for a step, counts on; so does what it took too much
  function take(S, k, most, least) { // how many steps k this picture paints: as many as its time still allows, of most, and never under least
    const p = PRICE[k], n = Math.max(Math.min(least || 0, most), Math.min(most, Math.floor(S.left / p + 1e-6))); S.left -= n * p; S.spent += n * p; S.got[k] += n; S.asked[k] = Math.max(S.asked[k], S.got[k] - n + most); return n;
  }
  function some(S, k, all, least) { // steps that every picture needs again, near ones first (a tree, a page of lines): how many of all. Their share goes down slowly and up quickly, so nothing flickers. least: so many show even with no time left
    if (!(all > 0)) return 0; const o = S.share[k] === undefined ? (S.free ? 1 : 0) : S.share[k], full = S.free ? 1 : Math.min(1, Math.max(0, S.left) / (all * PRICE[k])), can = S.go ? full : Math.min(full, o), s = S.share[k] = can > o ? Math.min(can, o + 0.20) : Math.max(can, o - 0.04), n = Math.min(all, Math.max(least || 0, Math.ceil(s * all))); S.asked[k] += all; S.got[k] += n; S.left -= n * PRICE[k]; S.spent += n * PRICE[k]; return n;
  }
  function cut(S) { S.share = {}; S.left = 0; } // another place: the painting starts from white paper
  function felt(S, dt) { S.late += 0.05 * ((dt > LATE ? 1 : 0) - S.late); } // dt: the s from the picture before to this one on the screen
  function saw(S, ms, spent, strict) { // the GPU took ms for a picture of steps worth spent. A phone's GPU slows its clock down when it has little to do, and then the same picture takes more ms while nothing is late. So a price goes up only while pictures come late, or in Measure (strict), and it goes down at any time
    if (!(ms > 0 && ms < 200 && spent > 0)) return; const r = Math.max(0.05, Math.min(20, ms / spent)); if (r < S.rate || strict || S.late > 0.15) S.rate += 0.08 * (r - S.rate);
  }
  return { ORDER: ORDER, PRICE: PRICE, TIME: TIME, make: make, begin: begin, take: take, some: some, cut: cut, felt: felt, saw: saw };
})();
