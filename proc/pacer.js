// The frame pacer: it measures the screen's refresh period and draws on every N-th refresh, with N fixed (spec 14.2). The steps go on every refresh
// whatever N is (Tony's call A at build 126: the ladder's slower rate slows only the draw), so a frame at 30 fps holds the same few steps as one at 60.
// The degradation ladder raises N after late frames, and lowers it again after calm. The frames never wait for the GPU.
// Build 326 (Tony, 2026-12-29: "It's really jarring how the speed drops too near trees."): the game goes first, and the pictures take what it leaves. On his phone's log of build 320 the pictures near trees took a whole refresh, at the options' fixed 60 a second, and the steps got the rest: 11 of 120 a second. So:
// - N is the ladder's (base) or, when the due steps and the pictures do not both fit, a larger one (tight): 30 pictures a second in place of 60 also at a fixed 60, which is the most and no promise
// - The steps' part of a refresh is ms and no count (credit), and each step costs what a step of its kind took last (price): a pair in free flight 2 ms a step on his phone, a step in a hit 16. The page knows a step's kind when it sends it, so the first heavy step counts in full, and no rule has to guess that a hit comes near
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pacer = (function () {
  'use strict';
  const P = FBF.PACE, FN = FBF.FN;
  function make() { return { least: 1, base: 1, tight: 1, asks: 0, eased: 0, tried: -1e9, again: BACK, heavy: 1e9, kind: 0, price: new Float64Array(KINDS), told: new Float64Array(3 * KINDS), allow: 2, credit: 0, timed: false, drawMs: 1, slotMs: 0, last: new Float64Array(3), cut: CUT, wait: 0, off: NaN, load: 1, hold: P.calm, stepped: -1e9, fixed: 0, period: 1000 / 60, est: new Float32Array(64), tmp: new Float32Array(64), estN: 0, estI: 0, lastTs: 0, lastDraw: 0, sdt: 0, N: 1, Nmax: 2, late: new Uint8Array(P.window), lateI: 0, lateN: 0, calm: 0, dt: 0, drawn: 0, lateDrawn: 0, skipped: 0, refreshes: 0, lastLate: 0 }; } // lateDrawn: drawn frames that came late; skipped: refreshes with no frame because the GPU was behind
  function median(Q) { const n = Q.estN, a = Q.tmp; for (let i = 0; i < n; i++) { const v = Q.est[i]; let j = i; while (j > 0 && a[j - 1] > v) { a[j] = a[j - 1]; j--; } a[j] = v; } Q.period = a[n >> 1]; } // the refresh period: an insertion sort into a scratch array, and the result stored in place, so nothing is boxed
  function flag(Q, late, fn) { // fn: the frame's numbers (FBF.FN), the refresh's time at fn[FN.ts]
    Q.lastLate = late; if (fn[FN.ts] - Q.tried < TRY) return; // (build 326: a try of the faster rate may be late)
    Q.lateN += late - Q.late[Q.lateI]; Q.late[Q.lateI] = late; Q.lateI = (Q.lateI + 1) % P.window;
    if (late) Q.calm = fn[FN.ts];
    if (!Q.fixed && Q.lateN > P.up && Q.N < Q.Nmax) { Q.base = Q.N + 1; Q.late.fill(0); Q.lateN = 0; Q.calm = fn[FN.ts]; Q.hold = fn[FN.ts] - Q.stepped < 1e4 ? Math.min(40, 2 * Q.hold) : P.calm; } // build 181: a fixed rate (the options) climbs no ladder
  }
  function tick(Q, fn) { // one refresh (its time at fn[FN.ts]): true when this refresh draws. Q.sdt: the real time since the refresh before (s), which the steps take (Q.dt: since the draw before)
    const ts = fn[FN.ts]; Q.refreshes++; Q.sdt = Q.lastTs ? (ts - Q.lastTs) / 1000 : Q.period / 1000;
    if (Q.lastTs) { const d = ts - Q.lastTs; if (d > 2 && d < 100) { Q.est[Q.estI] = d; Q.estI = (Q.estI + 1) % 64; if (Q.estN < 64) Q.estN++; } }
    Q.lastTs = ts;
    if (Q.estN >= 16 && Q.refreshes % 32 === 0) { median(Q); const hz = 1000 / Q.period; Q.Nmax = Math.max(1, Math.floor(hz / (hz > 90 ? P.floor[1] : P.floor[0]) + 0.01)); }
    if (Q.fixed) Q.base = Math.max(1, Math.round(1000 / Q.period / Q.fixed)); // build 181: a fixed 30 or 60 frames a second (the options): every N-th refresh
    else if (Q.base < Q.least) { Q.base = Q.least; Q.calm = ts; } // build 319 (Tony's call 2A, 2026-12-29: "More engines, at 30 pictures a second."): least, the refreshes a picture that a plane of this size asks for on this device (proc/device.js). The steps go first, so no frame has to come late before
    tighten(Q, fn); Q.N = Math.max(Q.base, Q.tight);
    if (!Q.lastDraw) { Q.lastDraw = ts; Q.dt = Q.period / 1000; Q.drawn++; return true; }
    const gap = Math.round((ts - Q.lastDraw) / Q.period);
    if (gap < Q.N) return false;
    Q.dt = (ts - Q.lastDraw) / 1000; Q.lastDraw = ts; Q.drawn++;
    if (gap > Q.N) Q.lateDrawn++;
    flag(Q, gap > Q.N ? 1 : 0, fn);
    return true;
  }
  function skip(Q, fn) { Q.skipped++; Q.drawn--; flag(Q, 1, fn); } // the GPU is too far behind: this frame is not drawn, and it counts as late
  const SURE = 6, BACK = 1000, SPARE = 0.92, TRY = 150, LONG = 20000, LESS = 0.8; // Claude's: so many refreshes in a row in which the GPU does not keep up bring a slower picture, and after so long (ms) with room to spare the faster one comes back
  function tighten(Q, fn) { // build 326: the least N at which the GPU keeps up with the due steps and the pictures
    const ts = fn[FN.ts], n0 = Math.max(1, Q.base); if (!Q.timed) { Q.tight = 1; return; } if (Q.tight < n0) Q.tight = n0;
    const S = stepsMs(Q, fn), slow = S > 0.98 * room(Q), like = Q.drawMs / priceOf(Q, Q.kind); // like: a picture beside a step, which the GPU's clock does not change
    if (slow || late(Q) >= 1) { Q.eased = ts; if (Q.tight < Q.Nmax && ts - Q.tried > TRY && ++Q.asks >= SURE) { Q.again = ts - Q.tried < 3 * BACK ? Math.min(LONG, 2 * Q.again) : BACK; Q.heavy = like; Q.tight++; Q.asks = 0; } return; } Q.asks = 0;
    // The way back. A phone lowers its GPU's clock until the work fills most of the time, so at the slower rate all prices rise and say that the faster one does not fit. So with no queue at this rate the faster one is tried all the same, and each try that fails makes the next one wait twice as long, until the pictures get cheaper
    if (Q.tight <= n0 || late(Q) > 0) { Q.eased = ts; return; } if (like < LESS * Q.heavy) Q.again = BACK;
    if (ts - Q.eased > (S + Q.drawMs / (Q.tight - 1) > SPARE * Q.cut * Q.period ? Q.again : BACK)) { Q.tight--; Q.eased = ts; Q.tried = ts; }
  }
  function relax(Q, fn) { // after calm, a lower N if the GPU has room at the faster rate (Tony's call 2A at build 122): its steps a refresh (need) at the GPU's own time a step, and the faster rate's share of a draw, within the headroom of a refresh. Before build 123 the rule held this rate's whole frame against
    // the faster rate's room: at 30 fps a frame runs twice the steps of a frame at 60 fps, so no phone met it and N never came down.
    // Build 247: the room is the whole refresh (up to build 246 80% of it). A phone lowers its GPU's clock until the work fills most of the time, so a light load reads as a heavy one, and the rule waited for luck. A try that fails (late frames again within 10 s) makes the next one wait twice as long
    const ts = fn[FN.ts];
    if (!Q.fixed && Q.base > Math.max(1, Q.least) && ts - Q.calm > Q.hold * 1000 && stepsMs(Q, fn) + Q.drawMs / Q.base < P.headroom * Q.period) { Q.base--; Q.calm = ts; Q.stepped = ts; } // (build 326: the room at the present rate counts, as in tighten. With the faster rate's share of a draw a lowered clock could hold the slower rate for good)
  }
  // What the steps may take of a refresh (Q.credit, ms; build 182, in slots up to build 323): each refresh adds the ms that the pictures leave (room), at the most twice that, so idle refreshes save no burst, and each step that goes takes its price off. A step goes while any of it is left, so the last one may overdraw it, and the next refreshes pay that back.
  // The GPU's own time says what a step costs: each answer gives the ms of its steps' pass and of its draw. With no GPU timestamps on the device the steps count as slots (allow): a late frame cuts allow to 0.7 of itself and an on-time frame adds 0.05.
  // Build 247 (Tony, 2026-12-25, 21:55: "Fix whatever is late first."). In every phone log from build 193 to 246 the GPU stood at 13.9 to 14.0 ms a frame, which is 85% of a refresh, the cut of these builds, whatever a step cost. A phone lowers its GPU's clock until the work fills
  // most of the time. At that clock a step took 6.2 ms in the cruise and 4.7 ms at the full clock, the pacer read the 6.2 ms as "no room", and it left out one step in 14. So the GPU never had more work, and its clock stayed low. Now:
  // - the cut starts at 90%, so the work that is due may fill the GPU, and the phone raises the clock. How long each frame's work waits behind the frame before (the GPU's own time stamps against the page's clock) steers it: down to 75% while the work waits, up to 95% while it does not
  // - a slot's price is the middle one of the last three answers, so one odd answer moves nothing (before: down halfway at once and up a tenth of the way, so the noise alone held it under the true number)
  // - the game's clock runs at the share of its speed that fits (load), so an overload slows the game evenly. Before, the steps that did not fit were cut off refresh by refresh, and the shown time went on by 1, 2, 2, 1 steps
  // Build 253 (Tony's phone log of build 247: in the steps with all of the solve the GPU stood at 12.5 ms a frame, 75% of a refresh, and the game at 59 steps a second): on his phone each frame waits 2 to 3 ms for the screen's own work, whatever the game sends. Build 247 took that for a queue and lowered the cut to 85%. So a wait counts from 5 ms on, the cut
  // falls to 88% at the least, and the game's clock comes back twice as fast once the steps fit again
  const CUT = 0.92, LEAST = 0.88, MOST = 0.97, WAITS = 5, FREE = 3.5, JUMP = 200; // Claude's: the cut at the start and its limits, and the wait (ms) over which it falls and under which it rises. Slots of 10 ms each go 1, 2, 1, 2 to a refresh, and each second refresh waits for a part of one, so both waits grow with the slot's own time
  function need(Q, fn) { return (fn[FN.pace] > 0 ? fn[FN.pace] : FBF.TIME.rate) * Q.period / 1000; } // the slots a refresh that the clock asks for at its scale
  const KINDS = 6, PAIR = 0, LONE = 1, ONE = 2, ALL = 3, REST = 4, READY = 5, GUESS = [1, 1.9, 3.5, 6.5, 2.2, 4]; // the kinds of a step by its cost: half of a pair in free flight, alone in free flight, with one round and the contacts' kernels, with all of the solve, half of any other pair (a plane at rest, one with webs), and (build 385) ready for a hit: near a tree, and one round for as long as nothing touches. GUESS: what each costs beside the first one, from Tony's phone's logs, until the GPU has told its own
  function priceOf(Q, k) { if (Q.price[k] > 0) return Q.price[k]; for (let i = 0; i < KINDS; i++) if (Q.price[i] > 0) return Q.price[i] * GUESS[k] / GUESS[i]; return 2 * GUESS[k]; } // the ms of the GPU for one step of the kind k
  function kindOf(way, pair) { return pair ? (way === 1 ? PAIR : REST) : way === 1 ? LONE : way === 2 ? ONE : way === 3 ? READY : ALL; } // way: the step's word 71 (proc/keeper.js's calm)
  function stepsMs(Q, fn) { return need(Q, fn) * priceOf(Q, Q.kind); } // the ms a refresh of the steps that the clock asks for, at the price of the newest one
  const KEEP = 0.4; // Claude's: the share of a refresh that the steps have in any case, however long a picture takes. Up to build 323 they had a tenth of a slot, and in a wreck whose picture took the whole refresh the game stood nearly still
  function late(Q) { const w = Math.max(WAITS, 0.6 * Q.slotMs); return Math.max(0, Math.min(1, (Q.wait - w) / (0.5 * Q.period))); } // build 326: how far the GPU is behind, by how long each frame's work waits for it: 0 not at all, 1 by half a refresh more than it always waits
  function room(Q) { return Math.max(KEEP * Q.period, Q.period * Q.cut - late(Q) * Q.drawMs / Q.N); } // the ms of a refresh that the steps may take. While no work waits the GPU has time left, whatever the prices say, so the steps may take all of it: a phone's GPU raises its clock only once it is full. As the GPU falls behind they leave the pictures theirs
  function load(Q, fn) { // each refresh, before the clock goes on: the share of its speed that the GPU keeps up with, into fn[FN.load]
    const S = stepsMs(Q, fn), can = 0.98 * room(Q), aim = Q.timed && S > can ? can / S : 1; Q.load += (aim - Q.load) * (aim < Q.load ? 0.35 : 0.2); fn[FN.load] = Q.load; fn[FN.fits] = Q.timed ? 1000 * can / (priceOf(Q, Q.kind) * Q.period) : 0; // (fits, build 348: the slots a second of the newest kind for which the GPU has room, 0 where no clock tells: proc/clock.js's fit)
  }
  function refill(Q) { const g = Q.sdt > 0 ? Math.max(1, Math.min(2, Math.round(1000 * Q.sdt / Q.period))) : 1, a = Q.timed ? room(Q) : Q.allow; Q.credit = Math.min(Q.credit + g * a, 2 * (Q.timed ? a : Math.max(a, 1))); } // each refresh that may send steps. Build 315: a refresh that the screen left out gives its share too. Up to build 314 that share was lost, so the steps got the less room the more pictures came late
  function may(Q) { return Q.timed ? Q.credit > 0 : Q.credit >= 1; } // may one more step go in this refresh
  function spend(Q, kind, n) { Q.kind = kind; Q.credit -= Q.timed ? n * priceOf(Q, kind) : n; if (Q.credit < -3 * Q.period) Q.credit = -3 * Q.period; } // n steps of a kind go
  function begins(Q, gpuMs, subMs) { // the GPU's own time at which a frame's work began, and the page's time at which it was sent: how long it waited (ms). The two clocks' offset is the least that was seen, which creeps up by 2 us a frame, as the clocks may drift. A wait past JUMP is no wait: the GPU's counter started again (a phone may do that when its GPU slept), so the offset starts again too, and the frame tells nothing (-1)
    const d = gpuMs - subMs; if (!(Q.off <= d) || d - Q.off > JUMP) { const first = Q.off !== Q.off || d < Q.off; Q.off = d; return first ? 0 : -1; } const w = d - Q.off; Q.off += Math.min(0.002, w); return w;
  }
  function answered(Q, st, passMs, drawMs, waitMs) { // st's answer is in: its steps' pass and its draw (ms, from the GPU's timestamps; -1 with none), and how long it waited
    if (drawMs >= 0 && st.shows) Q.drawMs = 0.8 * Q.drawMs + 0.2 * drawMs;
    if (waitMs >= 0) { Q.wait = 0.8 * Q.wait + 0.2 * waitMs; const w = 0.6 * Q.slotMs; if (Q.wait > Math.max(WAITS, w)) Q.cut = Math.max(LEAST, Q.cut - 0.01); else if (Q.wait < Math.max(FREE, 0.7 * w)) Q.cut = Math.min(MOST, Q.cut + 0.002); }
    if (st.k === 0 || passMs < 0) return;
    Q.slotMs = middle(Q.last, 0, passMs / st.k); const n = st.kinds; if (!n) return; let sum = 0; for (let i = 0; i < KINDS; i++) sum += n[i] * priceOf(Q, i); if (!(sum > 0)) return;
    const r = passMs / sum; for (let i = 0; i < KINDS; i++) SEEN[i] = n[i] > 0 ? priceOf(Q, i) * r : 0; for (let i = 0; i < KINDS; i++) if (n[i] > 0) Q.price[i] = middle(Q.told, 3 * i, SEEN[i]); // steps of more than one kind in one answer: each kind's price goes by the same share
  }
  const SEEN = new Float64Array(KINDS);
  function middle(p, o, c) { const a = p[o + 1], b = p[o + 2]; p[o] = a; p[o + 1] = b; p[o + 2] = c; return a === 0 || b === 0 ? c : Math.max(Math.min(a, b), Math.min(Math.max(a, b), c)); } // the newest reading c joins the last two at p[o]: the middle one of the three, so one odd answer moves nothing
  function lateFrame(Q, late) { if (Q.timed) return; if (late) Q.allow = Math.max(0.2, 0.7 * Q.allow); else Q.allow = Math.min(FBF.TIME.kmax, Q.allow + 0.05); } // a device with no timestamps: the frames' lateness alone
  return { make: make, tick: tick, skip: skip, relax: relax, load: load, room: room, refill: refill, may: may, spend: spend, kindOf: kindOf, priceOf: priceOf, KINDS: KINDS, READY: READY, PAIR: PAIR, begins: begins, answered: answered, lateFrame: lateFrame };
})();
