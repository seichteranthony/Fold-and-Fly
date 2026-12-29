// The frame pacer: it measures the screen's refresh period and draws on every N-th refresh, with N fixed (spec 14.2). The steps go on every refresh
// whatever N is (Tony's call A at build 126: the ladder's slower rate slows only the draw), so a frame at 30 fps holds the same few steps as one at 60.
// The degradation ladder raises N after late frames, and lowers it again after calm. The frames never wait for the GPU.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pacer = (function () {
  'use strict';
  const P = FBF.PACE, FN = FBF.FN;
  function make() { return { least: 1, allow: 2, credit: 0, timed: false, drawMs: 1, slotMs: 0, heavy: 0, last: new Float64Array(3), cut: CUT, wait: 0, off: NaN, load: 1, hold: P.calm, tried: -1e9, fixed: 0, period: 1000 / 60, est: new Float32Array(64), tmp: new Float32Array(64), estN: 0, estI: 0, lastTs: 0, lastDraw: 0, sdt: 0, N: 1, Nmax: 2, late: new Uint8Array(P.window), lateI: 0, lateN: 0, calm: 0, dt: 0, drawn: 0, lateDrawn: 0, skipped: 0, refreshes: 0, lastLate: 0 }; } // lateDrawn: drawn frames that came late; skipped: refreshes with no frame because the GPU was behind
  function median(Q) { const n = Q.estN, a = Q.tmp; for (let i = 0; i < n; i++) { const v = Q.est[i]; let j = i; while (j > 0 && a[j - 1] > v) { a[j] = a[j - 1]; j--; } a[j] = v; } Q.period = a[n >> 1]; } // the refresh period: an insertion sort into a scratch array, and the result stored in place, so nothing is boxed
  function flag(Q, late, fn) { // fn: the frame's numbers (FBF.FN), the refresh's time at fn[FN.ts]
    Q.lastLate = late;
    Q.lateN += late - Q.late[Q.lateI]; Q.late[Q.lateI] = late; Q.lateI = (Q.lateI + 1) % P.window;
    if (late) Q.calm = fn[FN.ts];
    if (!Q.fixed && Q.lateN > P.up && Q.N < Q.Nmax) { Q.N++; Q.late.fill(0); Q.lateN = 0; Q.calm = fn[FN.ts]; Q.hold = fn[FN.ts] - Q.tried < 1e4 ? Math.min(40, 2 * Q.hold) : P.calm; } // build 181: a fixed rate (the options) climbs no ladder
  }
  function tick(Q, fn) { // one refresh (its time at fn[FN.ts]): true when this refresh draws. Q.sdt: the real time since the refresh before (s), which the steps take (Q.dt: since the draw before)
    const ts = fn[FN.ts]; Q.refreshes++; Q.sdt = Q.lastTs ? (ts - Q.lastTs) / 1000 : Q.period / 1000;
    if (Q.lastTs) { const d = ts - Q.lastTs; if (d > 2 && d < 100) { Q.est[Q.estI] = d; Q.estI = (Q.estI + 1) % 64; if (Q.estN < 64) Q.estN++; } }
    Q.lastTs = ts;
    if (Q.estN >= 16 && Q.refreshes % 32 === 0) { median(Q); const hz = 1000 / Q.period; Q.Nmax = Math.max(1, Math.floor(hz / (hz > 90 ? P.floor[1] : P.floor[0]) + 0.01)); }
    if (Q.fixed) Q.N = Math.max(1, Math.round(1000 / Q.period / Q.fixed)); // build 181: a fixed 30 or 60 frames a second (the options): every N-th refresh
    else if (Q.N < Q.least) { Q.N = Q.least; Q.calm = ts; } // build 319 (Tony's call 2A, 2026-12-29: "More engines, at 30 pictures a second."): least, the refreshes a picture that a plane of this size asks for on this device (proc/device.js). The steps go first, so no frame has to come late before
    if (!Q.lastDraw) { Q.lastDraw = ts; Q.dt = Q.period / 1000; Q.drawn++; return true; }
    const gap = Math.round((ts - Q.lastDraw) / Q.period);
    if (gap < Q.N) return false;
    Q.dt = (ts - Q.lastDraw) / 1000; Q.lastDraw = ts; Q.drawn++;
    if (gap > Q.N) Q.lateDrawn++;
    flag(Q, gap > Q.N ? 1 : 0, fn);
    return true;
  }
  function skip(Q, fn) { Q.skipped++; Q.drawn--; flag(Q, 1, fn); } // the GPU is too far behind: this frame is not drawn, and it counts as late
  function relax(Q, fn) { // after calm, a lower N if the GPU has room at the faster rate (Tony's call 2A at build 122): its steps a refresh (need) at the GPU's own time a step, and the faster rate's share of a draw, within the headroom of a refresh. Before build 123 the rule held this rate's whole frame against
    // the faster rate's room: at 30 fps a frame runs twice the steps of a frame at 60 fps, so no phone met it and N never came down.
    // Build 247: the room is the whole refresh (up to build 246 80% of it). A phone lowers its GPU's clock until the work fills most of the time, so a light load reads as a heavy one, and the rule waited for luck. A try that fails (late frames again within 10 s) makes the next one wait twice as long
    const ts = fn[FN.ts];
    if (!Q.fixed && Q.N > Math.max(1, Q.least) && ts - Q.calm > Q.hold * 1000 && need(Q, fn) * Q.slotMs + Q.drawMs / (Q.N - 1) < P.headroom * Q.period) { Q.N--; Q.calm = ts; Q.tried = ts; }
  }
  // The slots a refresh (Q.allow; build 182): a refresh sends its due slots while its credit lasts, and each refresh adds allow to the credit (at most twice allow, so idle refreshes save no burst).
  // The GPU's own time says how many fit: each answer gives the ms of a slot (its steps' pass over its slots, from the GPU's timestamps) and of a draw, and allow aims at the slots whose ms, with
  // a draw every N refreshes, fill Q.cut of a refresh's period. With no GPU timestamps on the device, a late frame cuts allow to 0.7 of itself and an on-time frame adds 0.05.
  // Build 247 (Tony, 2026-12-25, 21:55: "Fix whatever is late first."). In every phone log from build 193 to 246 the GPU stood at 13.9 to 14.0 ms a frame, which is 85% of a refresh, the cut of these builds, whatever a step cost. A phone lowers its GPU's clock until the work fills
  // most of the time. At that clock a step took 6.2 ms in the cruise and 4.7 ms at the full clock, the pacer read the 6.2 ms as "no room", and it left out one step in 14. So the GPU never had more work, and its clock stayed low. Now:
  // - the cut starts at 90%, so the work that is due may fill the GPU, and the phone raises the clock. How long each frame's work waits behind the frame before (the GPU's own time stamps against the page's clock) steers it: down to 75% while the work waits, up to 95% while it does not
  // - a slot's price is the middle one of the last three answers, so one odd answer moves nothing (before: down halfway at once and up a tenth of the way, so the noise alone held it under the true number)
  // - the game's clock runs at the share of its speed that fits (load), so an overload slows the game evenly. Before, the steps that did not fit were cut off refresh by refresh, and the shown time went on by 1, 2, 2, 1 steps
  // Build 253 (Tony's phone log of build 247: in the steps with all of the solve the GPU stood at 12.5 ms a frame, 75% of a refresh, and the game at 59 steps a second): on his phone each frame waits 2 to 3 ms for the screen's own work, whatever the game sends. Build 247 took that for a queue and lowered the cut to 85%. So a wait counts from 5 ms on, the cut
  // falls to 88% at the least, and the game's clock comes back twice as fast once the steps fit again
  const CUT = 0.92, LEAST = 0.88, MOST = 0.97, WAITS = 5, FREE = 3.5, JUMP = 200; // Claude's: the cut at the start and its limits, and the wait (ms) over which it falls and under which it rises. Slots of 10 ms each go 1, 2, 1, 2 to a refresh, and each second refresh waits for a part of one, so both waits grow with the slot's own time
  function need(Q, fn) { return (fn[FN.pace] > 0 ? fn[FN.pace] : FBF.TIME.rate) * Q.period / 1000; } // the slots a refresh that the clock asks for at its scale
  function room(Q, ms) { return Math.max(0.1, (Q.period * Q.cut - Q.drawMs / Q.N) / Math.max(ms, 1e-3)); } // the slots of ms each that fit in a refresh
  function fits(Q, soon) { return soon ? Math.min(Q.allow, Math.max(1, room(Q, Math.max(Q.heavy, Q.slotMs)))) : Q.allow; } // soon: a contact may come, whose slots cost more (heavy: what one took last), so the queue in front of them stays short (builds 181 to 246: one slot at the most)
  function load(Q, fn, soon) { // each refresh, before the clock goes on: the share of its speed that the GPU keeps up with, into fn[FN.load]
    const n = need(Q, fn), can = 0.98 * fits(Q, soon), aim = Q.timed && n > can ? can / n : 1; Q.load += (aim - Q.load) * (aim < Q.load ? 0.35 : 0.12); fn[FN.load] = Q.load;
  }
  function credit(Q, soon) { const g = Q.sdt > 0 ? Math.max(1, Math.min(2, Math.round(1000 * Q.sdt / Q.period))) : 1; /* build 315: a refresh that the screen left out gives its share too. Up to build 314 that share was lost, so the steps got the less room the more pictures came late */ Q.credit = Math.min(Q.credit + g * Q.allow, 2 * Math.max(Q.allow, 1)); return Math.floor(soon ? Math.min(Q.credit, Math.ceil(fits(Q, true))) : Q.credit); } // the slots this refresh may send
  function spent(Q, k) { Q.credit -= k; if (Q.credit < -1) Q.credit = -1; }
  function begins(Q, gpuMs, subMs) { // the GPU's own time at which a frame's work began, and the page's time at which it was sent: how long it waited (ms). The two clocks' offset is the least that was seen, which creeps up by 2 us a frame, as the clocks may drift. A wait past JUMP is no wait: the GPU's counter started again (a phone may do that when its GPU slept), so the offset starts again too, and the frame tells nothing (-1)
    const d = gpuMs - subMs; if (!(Q.off <= d) || d - Q.off > JUMP) { const first = Q.off !== Q.off || d < Q.off; Q.off = d; return first ? 0 : -1; } const w = d - Q.off; Q.off += Math.min(0.002, w); return w;
  }
  function answered(Q, st, passMs, drawMs, waitMs) { // st's answer is in: its steps' pass and its draw (ms, from the GPU's timestamps; -1 with none), and how long it waited
    if (drawMs >= 0 && st.shows) Q.drawMs = 0.8 * Q.drawMs + 0.2 * drawMs;
    if (waitMs >= 0) { Q.wait = 0.8 * Q.wait + 0.2 * waitMs; const w = 0.6 * Q.slotMs; if (Q.wait > Math.max(WAITS, w)) Q.cut = Math.max(LEAST, Q.cut - 0.01); else if (Q.wait < Math.max(FREE, 0.7 * w)) Q.cut = Math.min(MOST, Q.cut + 0.002); }
    if (st.k === 0 || passMs < 0) return;
    const p = Q.last, a = p[1], b = p[2], c = passMs / st.k; p[0] = a; p[1] = b; p[2] = c; const mid = a === 0 || b === 0 ? c : Math.max(Math.min(a, b), Math.min(Math.max(a, b), c)), aim = Math.min(FBF.TIME.kmax, room(Q, mid));
    Q.slotMs = mid; if (st.hard) Q.heavy = Q.heavy > 0 ? 0.7 * Q.heavy + 0.3 * mid : mid; Q.allow += (aim - Q.allow) * (aim < Q.allow ? 0.5 : 0.25);
  }
  function lateFrame(Q, late) { if (Q.timed) return; if (late) Q.allow = Math.max(0.2, 0.7 * Q.allow); else Q.allow = Math.min(FBF.TIME.kmax, Q.allow + 0.05); } // a device with no timestamps: the frames' lateness alone
  return { make: make, tick: tick, skip: skip, relax: relax, load: load, credit: credit, spent: spent, begins: begins, answered: answered, lateFrame: lateFrame };
})();
