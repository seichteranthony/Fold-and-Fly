// The waves of birds (build 251; spec 12.2): which birds a wave brings, at which level, how they fly in, how long they wait between two attacks, and which of them may attack at once. The rules alone: proc/birds.js flies the birds.
// Tony: "a growing points pool and roll chance against it" (build 58), each wave rolls its own share of the birds of a higher tier ("both", build 59), and (2026-12-25) "Bird waves will get chance for high levels, going up with waves progress. The boss is a level 10."
// The pool, the tiers, the shares and the shorter waits are build 94's. Claude's: a bird rolls its level step by step, each step up with the chance n / (n + climb) in wave n; a bird of level l costs l times its tier's price, so a wave with high levels has fewer birds; and at most as many birds as the picture holds, with the points that are left over for their levels.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.waves = (function () {
  'use strict';
  const TIER = { merlin: 1, raven: 1, falcon: 2, starlings: 2, bald: 3, eagle: 5 }, BOSS = { eagle: 10 }; // tier 4 waits for Tony's birds. (Tony, 2026-12-26: "Golden eagles are only bosses and final bosses. Add some bald eagles for the lower level stuff.") A boss has one level, and its tier's price is for that one
  const N = {
    pool: [1.5, -0.5], luck: [0.85, 0.3], high: [0.15, 0.2], // build 94: a wave's points, by its number; how much of them it gets (the least, and how much more); its share of birds of a higher tier (the same)
    climb: 10, most: 8, crow: 1 / 6, // the wave in which a step up a level has an even chance; the most birds of a wave (a flock is one); how often the crow comes alone instead [b94]
    far: 85, near: 13, speed: 13, under: 8, left: 0.09, tight: 0.45, gap: 0.3, back: 0.5, up: 0.14, after: 0.14, // the fly-in: how far ahead of the plane it begins and where it breaks up (m), how fast it comes nearer (m/s), how far under the eye's own level it shows (degrees) and how far to the left (a share of its way), so that a phone's controls never hide it, how much narrower it is at its end, the room between two birds (m), how far the arms of the V lie back and up for each m to the side, and s from one bird's break to the next
    two: 2, balls: 3, // how many attack at once at the most (a threat and a complication: SKY RATS 4), and how many balls the step can fly (particle/frame.wgsl's rockS)
    met: 4, long: 45 }; // build 94: the waits fall toward a half over so many waves, and toward a half over so many s of a fight
  const USES = { merlin: 1, raven: 2, falcon: 1, starlings: 0, bald: 2, eagle: 2 }, HOLD = { merlin: 1, starlings: 2 }; // the balls that a bird's attack takes at the most; the hold that its beak takes: the step has one for each kind (particle/frame.wgsl's gripJ)
  const price = (tier) => tier * (tier + 1) / 2, cost = (x) => price(TIER[x.kind]) * (BOSS[x.kind] ? 1 : x.level), KINDS = Object.keys(TIER), open = (n) => { const p = N.pool[0] * n + N.pool[1]; return [...new Set(KINDS.map((k) => TIER[k]))].filter((t) => t === 1 || p >= 2 * price(t)).sort((a, b) => a - b); }; // the tiers that wave n can bring: one opens once the pool holds twice its price
  const boss = (() => { let n = 1; while (!open(n).includes(5)) n++; return n; })(); // the first wave with the eagle (21)
  function roll(n, dice) { // wave n's birds: { kind, level } each, the strongest tier first. dice: a number from 0 up to 1, a new one each time
    const T = open(n), top = T[T.length - 1], q = n / (n + N.climb), high = N.high[0] + N.high[1] * dice(), L = []; let left = (N.pool[0] * n + N.pool[1]) * (N.luck[0] + N.luck[1] * dice());
    const pick = (t) => { const K = KINDS.filter((k) => TIER[k] === t), kind = K[Math.floor(dice() * K.length)], x = { kind: kind, level: BOSS[kind] || 1 }; if (!BOSS[kind]) while (x.level < 10 && price(t) * (x.level + 1) <= left && dice() < q) x.level++; left -= cost(x); L.push(x); };
    pick(top); while (left >= 1 && L.length < N.most) { const up = T.filter((t) => t > 1 && price(t) <= left); pick(up.length && dice() < high ? up[Math.floor(dice() * up.length)] : 1); }
    for (let i = 0; i < 90 && left >= 1; i++) { const x = L[Math.floor(dice() * L.length)], p = price(TIER[x.kind]); if (!BOSS[x.kind] && x.level < 10 && p <= left) { x.level++; left -= p; } } return L; } // a full wave: the points left over make its birds stronger
  function rows(wide) { // the V in which they come: for each bird its place to the side, back and up (m) from the first one, which flies at the point. wide: how wide each is
    const out = [0.5 * wide[0], 0.5 * wide[0]]; return wide.map((w, i) => { if (!i) return [0, 0, 0]; const s = i & 1, x = out[s] + N.gap + 0.5 * w; out[s] = x + 0.5 * w; return [s ? x : -x, N.back * x, N.up * x]; }); }
  const cool = (n, t) => (0.5 + 0.5 * Math.exp(-Math.max(0, n - 1) / N.met)) * (0.5 + 0.5 * Math.exp(-t / N.long)); // how much of its wait a bird still takes in wave n, t s after the wave came: a quarter at the least
  function may(kind, balls, busy, used) { // may a bird of this kind begin its attack, which takes so many balls? busy: the birds that attack now, [kind, balls] each; used: the balls that fly without a bird (stones that fall)
    if (busy.length >= N.two) return false; let n = balls + used; for (const o of busy) { n += o[1]; if (HOLD[kind] && HOLD[o[0]] === HOLD[kind]) return false; } return n <= N.balls; }
  return { N: N, TIER: TIER, BOSS: BOSS, USES: USES, HOLD: HOLD, boss: boss, price: price, cost: cost, open: open, roll: roll, rows: rows, cool: cool, may: may };
})();
