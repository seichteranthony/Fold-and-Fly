// The frame pacer: it measures the screen's refresh period and draws on every N-th refresh, with N fixed (spec 14.2). The steps go on every refresh
// whatever N is (Tony's call A at build 126: the ladder's slower rate slows only the draw), so a frame at 30 fps holds the same few steps as one at 60.
// The degradation ladder raises N after late frames, and lowers it again after calm. The frames never wait for the GPU.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pacer = (function () {
  'use strict';
  const P = FBF.PACE, FN = FBF.FN;
  function make() { return { allow: 2, credit: 0, timed: false, drawMs: 1, slotMs: 0, fixed: 0, period: 1000 / 60, est: new Float32Array(64), tmp: new Float32Array(64), estN: 0, estI: 0, lastTs: 0, lastDraw: 0, sdt: 0, N: 1, Nmax: 2, late: new Uint8Array(P.window), lateI: 0, lateN: 0, calm: 0, dt: 0, drawn: 0, lateDrawn: 0, skipped: 0, refreshes: 0, lastLate: 0 }; } // lateDrawn: drawn frames that came late; skipped: refreshes with no frame because the GPU was behind
  function median(Q) { const n = Q.estN, a = Q.tmp; for (let i = 0; i < n; i++) { const v = Q.est[i]; let j = i; while (j > 0 && a[j - 1] > v) { a[j] = a[j - 1]; j--; } a[j] = v; } Q.period = a[n >> 1]; } // the refresh period: an insertion sort into a scratch array, and the result stored in place, so nothing is boxed
  function flag(Q, late, fn) { // fn: the frame's numbers (FBF.FN), the refresh's time at fn[FN.ts]
    Q.lastLate = late;
    Q.lateN += late - Q.late[Q.lateI]; Q.late[Q.lateI] = late; Q.lateI = (Q.lateI + 1) % P.window;
    if (late) Q.calm = fn[FN.ts];
    if (!Q.fixed && Q.lateN > P.up && Q.N < Q.Nmax) { Q.N++; Q.late.fill(0); Q.lateN = 0; Q.calm = fn[FN.ts]; } // build 181: a fixed rate (the options) climbs no ladder
  }
  function tick(Q, fn) { // one refresh (its time at fn[FN.ts]): true when this refresh draws. Q.sdt: the real time since the refresh before (s), which the steps take (Q.dt: since the draw before)
    const ts = fn[FN.ts]; Q.refreshes++; Q.sdt = Q.lastTs ? (ts - Q.lastTs) / 1000 : Q.period / 1000;
    if (Q.lastTs) { const d = ts - Q.lastTs; if (d > 2 && d < 100) { Q.est[Q.estI] = d; Q.estI = (Q.estI + 1) % 64; if (Q.estN < 64) Q.estN++; } }
    Q.lastTs = ts;
    if (Q.estN >= 16 && Q.refreshes % 32 === 0) { median(Q); const hz = 1000 / Q.period; Q.Nmax = Math.max(1, Math.floor(hz / (hz > 90 ? P.floor[1] : P.floor[0]) + 0.01)); }
    if (Q.fixed) Q.N = Math.max(1, Math.round(1000 / Q.period / Q.fixed)); // build 181: a fixed 30 or 60 frames a second (the options): every N-th refresh
    if (!Q.lastDraw) { Q.lastDraw = ts; Q.dt = Q.period / 1000; Q.drawn++; return true; }
    const gap = Math.round((ts - Q.lastDraw) / Q.period);
    if (gap < Q.N) return false;
    Q.dt = (ts - Q.lastDraw) / 1000; Q.lastDraw = ts; Q.drawn++;
    if (gap > Q.N) Q.lateDrawn++;
    flag(Q, gap > Q.N ? 1 : 0, fn);
    return true;
  }
  function skip(Q, fn) { Q.skipped++; Q.drawn--; flag(Q, 1, fn); } // the GPU is too far behind: this frame is not drawn, and it counts as late
  function relax(Q, fn) { // after calm, a lower N if the GPU has room at the faster rate (Tony's call 2A at build 122). The faster rate is judged by its own load: its steps a frame (its frame
    // time at the game's pace) at the GPU's usual ms a step (fn[FN.gpuStep]: a frame's GPU time over its steps, the median of the last answers), within the headroom of its frame time. The
    // frame time cancels: the GPU's time a step, at the clock's steps a second, must use less than the headroom of real time. Before build 123 the rule held this rate's whole frame against
    // the faster rate's room: at 30 fps a frame runs twice the steps of a frame at 60 fps, so no phone met it and N never came down
    const ts = fn[FN.ts];
    if (!Q.fixed && Q.N > 1 && ts - Q.calm > P.calm * 1000 && fn[FN.gpuStep] * fn[FN.pace] / 1000 < P.headroom) { Q.N--; Q.calm = ts; } // fn[FN.pace]: the clock's steps a second (build 179: the game's, or real time's in the accept test's flights)
  }
  // build 182, the slots a refresh (Q.allow): a refresh sends its due slots while its credit lasts, and each refresh adds allow to the credit (at most twice allow, so idle refreshes save no burst).
  // The GPU's own time says how many fit: each answer gives the ms of a slot (its steps' pass over its slots, from the GPU's timestamps) and of a draw, and allow aims at the slots whose ms, with
  // a draw every N refreshes, fill CUT of a refresh's period. It falls halfway to that aim at once, and it rises a tenth of the way each answer. With no GPU timestamps on the device, a late frame
  // cuts allow to 0.7 of itself and an on-time frame adds 0.05. A slot with contacts costs about ten free slots (28 ms on
  // Tony's phone at build 180), so a hit settles near one slot every other refresh: even frames, with game time slowed. Build 181 priced each slot from its answer's time, which on the phone
  // comes a frame late: it sent one slot a frame, and the pace fell to 30% (Tony's build 181 report). Before build 181 a refresh sent up to 4 slots behind 4 frames: a hit's frames ran 150 ms
  const CUT = 0.85; // Claude's: the share of a refresh's period that the GPU may fill
  function credit(Q, soon) { Q.credit = Math.min(Q.credit + Q.allow, 2 * Math.max(Q.allow, 1)); return soon && Q.credit > 1 ? 1 : Math.floor(Q.credit); } // the slots this refresh may send (soon: a contact may come, so one at most)
  function spent(Q, k) { Q.credit -= k; if (Q.credit < -1) Q.credit = -1; }
  function answered(Q, st, passMs, drawMs) { // st's answer is in: its steps' pass and its draw (ms, from the GPU's timestamps; -1 with none)
    if (drawMs >= 0 && st.shows) Q.drawMs = 0.8 * Q.drawMs + 0.2 * drawMs;
    if (st.k === 0 || passMs < 0) return;
    const per = passMs / st.k, aim = Math.max(0.1, (Q.period * CUT - Q.drawMs / Q.N) / Math.max(per, 1e-3));
    Q.allow = aim < Q.allow ? 0.5 * (Q.allow + aim) : Math.min(FBF.TIME.kmax, Q.allow + 0.1 * (aim - Q.allow)); Q.slotMs = per;
  }
  function lateFrame(Q, late) { if (Q.timed) return; if (late) Q.allow = Math.max(0.2, 0.7 * Q.allow); else Q.allow = Math.min(FBF.TIME.kmax, Q.allow + 0.05); } // a device with no timestamps: the frames' lateness alone
  return { make: make, tick: tick, skip: skip, relax: relax, credit: credit, spent: spent, answered: answered, lateFrame: lateFrame };
})();
