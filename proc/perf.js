// The perf overlay and the bench record (the perf spec's P0): the frame-time graph, the CPU and GPU times, the GPU's answer delay,
// the game clock's rate and the pools in use. The text updates four times a second; the frame loop only writes numbers into rings.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.perf = (function () {
  'use strict';
  const N = 240, FN = FBF.FN;
  function make() { return { iv: new Float32Array(N), cpu: new Float32Array(N), steps: new Uint8Array(N), late: new Uint8Array(N), i: 0, filled: 0, gpu: new Float32Array(N), gi: 0, gn: 0, gs: new Float32Array(N), si: 0, sn: 0, dr: new Float32Array(N), di: 0, dn: 0, vs: new Float32Array(N), vi: 0, vn: 0, wp: new Float32Array(N), wi: 0, wn: 0, ansF: new Float32Array(N), ansMs: new Float32Array(N), ai: 0, an: 0, sort: new Float32Array(N), mo: new Float64Array(3), last: 0, el: null, cv: null, txt: null, rec: null, ideal0: 0, target0: 0, rate: 1 }; }
  function frame(P, fn, steps, late) { // the frame's interval and CPU time (ms) at fn[FN.iv] and fn[FN.cpu]
    const ivMs = fn[FN.iv], cpuMs = fn[FN.cpu], i = P.i; P.iv[i] = ivMs; P.cpu[i] = cpuMs; P.steps[i] = steps; P.late[i] = late; P.i = (i + 1) % N; if (P.filled < N) P.filled++;
    if (P.rec && P.rec.k < P.rec.cap) { const r = P.rec, o = r.k * 8; r.rows[o] = performance.now() - r.t0; r.rows[o + 1] = ivMs; r.rows[o + 2] = cpuMs; r.rows[o + 3] = steps; r.rows[o + 4] = late; r.k++; }
  }
  function answer(P, frames, fn) { const ms = fn[FN.ansMs], gpuMs = fn[FN.ansGpu]; P.ansF[P.ai] = frames; P.ansMs[P.ai] = ms; P.ai = (P.ai + 1) % N; if (P.an < N) P.an++; if (gpuMs >= 0) { P.gpu[P.gi] = gpuMs; P.gi = (P.gi + 1) % N; if (P.gn < N) P.gn++; } if (fn[FN.ansStep] >= 0) { P.gs[P.si] = fn[FN.ansStep]; P.si = (P.si + 1) % N; if (P.sn < N) P.sn++; } if (fn[FN.ansDraw] >= 0) { P.dr[P.di] = fn[FN.ansDraw]; P.di = (P.di + 1) % N; if (P.dn < N) P.dn++; } if (fn[FN.ansVis] >= 0) { P.vs[P.vi] = fn[FN.ansVis]; P.vi = (P.vi + 1) % N; if (P.vn < N) P.vn++; } if (fn[FN.ansPip] >= 0) { P.wp[P.wi] = fn[FN.ansPip]; P.wi = (P.wi + 1) % N; if (P.wn < N) P.wn++; } } // dr: the draw's own pass (ms), build 132; wp (build 198): the bird camera's window's pass // gs: the GPU's ms a step (a frame's GPU time over its steps), for the pacer
  function stat(P, a, n, q) { const s = P.sort; for (let i = 0; i < n; i++) { const v = a[i]; let j = i; while (j > 0 && s[j - 1] > v) { s[j] = s[j - 1]; j--; } s[j] = v; } return n ? s[Math.min(n - 1, Math.floor(q * (n - 1)))] : 0; } // a quantile, with no allocation
  function mid(P, a, n, out, o) { const s = P.sort; for (let i = 0; i < n; i++) { const v = a[i]; let j = i; while (j > 0 && s[j - 1] > v) { s[j] = s[j - 1]; j--; } s[j] = v; } out[o] = n ? s[n >> 1] : 0; } // the median into out[o], with no allocation: the usual value, which a burst of heavy frames does not move
  function mean(a, n, out, o) { let s = 0; for (let i = 0; i < n; i++) s += a[i]; out[o] = n ? s / n : 0; } // into out[o]: a return would box the number
  function attach(P, parent) {
    const el = document.createElement('div'); el.id = 'perf';
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 70;
    const txt = document.createElement('pre');
    el.appendChild(cv); el.appendChild(txt); parent.appendChild(el);
    P.el = el; P.cv = cv; P.txt = txt;
  }
  function show(P, G, fn) { // four times a second (the frame's time at fn[FN.now])
    const now = fn[FN.now];
    if (!P.el || P.el.hidden || now - P.last < 250) return; // (build 167: a hidden panel draws nothing)
    P.last = now;
    const x = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height, per = G.Q.period * G.Q.N;
    x.clearRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(0, H - per * 2); x.lineTo(W, H - per * 2); x.stroke();
    for (let j = 0; j < P.filled; j++) { const k = (P.i - P.filled + j + N) % N, f = P.iv[k], c = P.cpu[k], bx = j * W / N; x.fillStyle = P.late[k] ? '#e05a4a' : '#6cc27a'; x.fillRect(bx, H - Math.min(H, f * 2), W / N + 0.5, Math.min(H, f * 2)); x.fillStyle = '#5aa0e0'; x.fillRect(bx, H - Math.min(H, c * 2), W / N + 0.5, Math.min(H, c * 2)); }
    const n = P.filled, mo = P.mo; mean(P.wp, P.wn, mo, 0); const wpm = mo[0]; mean(P.dr, P.dn, mo, 0); const drw = mo[0]; mean(P.iv, n, mo, 0); mean(P.cpu, n, mo, 1); mean(P.gpu, P.gn, mo, 2); const iv = mo[0], cpu = mo[1], cpu95 = stat(P, P.cpu, n, 0.95), gpu = mo[2], ans = stat(P, P.ansF, P.an, 0.5), ansMax = stat(P, P.ansF, P.an, 1), ansMs = stat(P, P.ansMs, P.an, 0.5); // wpm (build 198): the bird camera's window's pass
    let late = 0, steps = 0; for (let j = 0; j < n; j++) { late += P.late[j]; steps += P.steps[j]; }
    const C = G.C, di = C.ideal - P.ideal0, dt = C.target - P.target0; if (di > 0.05) { P.rate = dt / di; P.ideal0 = C.ideal; P.target0 = C.target; }
    P.txt.textContent =
      'FBF ' + FBF.BUILD.id + ' · M1 frame · ' + (G.E ? G.E.n + ' joints, ' + G.E.nS + ' sticks, ' + G.E.everyStep + ' dispatches a step' : '') + '\n' +
      (iv > 0 ? Math.round(1000 / iv) : 0) + ' fps (' + Math.round(1000 / G.Q.period) + ' Hz, N ' + G.Q.N + ') · frame ' + iv.toFixed(1) + ' ms · late ' + late + ' of ' + n + (G.Q.skipped ? ' · GPU waits ' + G.Q.skipped : '') + '\n' +
      'CPU ' + cpu.toFixed(2) + ' ms a frame (p95 ' + cpu95.toFixed(2) + ') · GPU ' + (P.gn ? gpu.toFixed(2) + ' ms (draw ' + drw.toFixed(2) + (P.wn ? ', window ' + wpm.toFixed(2) : '') + ')' : 'no timestamps') + ' · ' + (n ? (steps / n).toFixed(2) : 0) + ' steps a frame\n' +
      'answer ' + ans + ' frames, max ' + ansMax + ' (' + ansMs.toFixed(1) + ' ms) · in flight ' + G.inFlight + ' · game time ' + Math.round(P.rate * 100) + '% · step ' + C.k + (C.paused ? ' · paused' : '') + '\n' +
      'snapshot ' + (G.snapTime ? ((now - G.snapTime) / 1000).toFixed(0) + ' s ago' : 'none') + ' · saved ' + (G.saveTime ? ((now - G.saveTime) / 1000).toFixed(0) + ' s ago' : (FBF.store.ready() ? 'not yet' : 'no storage')) + (G.lostCount ? ' · GPU resets ' + G.lostCount : '') + '\n' + FBF.hear.line() + '\n' + FBF.music.line(); // build 226: what the sound costs. Build 228: where the music stands
  }
  function record(P, cap) { P.rec = { rows: new Float32Array(cap * 8), cap: cap, k: 0, t0: performance.now() }; } // the bench's per-frame rows: time, interval, CPU, steps, late
  return { make: make, frame: frame, answer: answer, attach: attach, show: show, record: record, stat: stat, mean: mean, mid: mid };
})();
