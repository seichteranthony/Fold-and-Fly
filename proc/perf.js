// The monitor and the bench record (the perf spec's P0): the frame-time graph, the CPU and GPU times, the GPU's answer delay,
// the game clock's rate and the pools in use. The text updates four times a second; the frame loop only writes numbers into rings.
// Build 232 (Tony, 2026-12-25, 07:33 and 07:34: "Graphics settings should also show the rendering details, resolution, and most of the perf monitor stuff. Game shows the graph and frame rate.",
// "No game options gets the perf visual and a legend."): the monitor lies in the options and no longer on the game. The Game tab has the frame rate, the graph and its legend, the Graphics tab the
// picture's details and the rest of the numbers, and the Sound tab the lines of the sound and of the music. Only the open tab's part is worked out, and nothing while the options are shut.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.perf = (function () {
  'use strict';
  const N = 240, FN = FBF.FN;
  function make() { return { tr: null, busy: 0, ways: new Float64Array(25), wayAt: 0, hold: new Float64Array(4), lat: new Float64Array(6), iv: new Float32Array(N), cpu: new Float32Array(N), steps: new Uint8Array(N), late: new Uint8Array(N), i: 0, filled: 0, gpu: new Float32Array(N), gi: 0, gn: 0, gs: new Float32Array(N), si: 0, sn: 0, dr: new Float32Array(N), di: 0, dn: 0, vs: new Float32Array(N), vi: 0, vn: 0, wp: new Float32Array(N), wi: 0, wn: 0, ansF: new Float32Array(N), ansMs: new Float32Array(N), ai: 0, an: 0, sort: new Float32Array(N), mo: new Float64Array(3), last: 0, box: null, cv: null, fps: null, key: null, list: null, snd: null, rows: null, rec: null, ideal0: 0, target0: 0, rate: 1 }; }
  function frame(P, fn, steps, late) { // the frame's interval and CPU time (ms) at fn[FN.iv] and fn[FN.cpu]
    const ivMs = fn[FN.iv], cpuMs = fn[FN.cpu], i = P.i; P.iv[i] = ivMs; P.cpu[i] = cpuMs; P.steps[i] = steps; P.late[i] = late; P.i = (i + 1) % N; if (P.filled < N) P.filled++;
    if (P.rec && P.rec.k < P.rec.cap) { const r = P.rec, o = r.k * 8; r.rows[o] = performance.now() - r.t0; r.rows[o + 1] = ivMs; r.rows[o + 2] = cpuMs; r.rows[o + 3] = steps; r.rows[o + 4] = late; r.k++; }
  }
  function answer(P, frames, fn) { const ms = fn[FN.ansMs], gpuMs = fn[FN.ansGpu]; if (gpuMs > 0) P.busy += gpuMs; P.ansF[P.ai] = frames; P.ansMs[P.ai] = ms; P.ai = (P.ai + 1) % N; if (P.an < N) P.an++; if (gpuMs >= 0) { P.gpu[P.gi] = gpuMs; P.gi = (P.gi + 1) % N; if (P.gn < N) P.gn++; } if (fn[FN.ansStep] >= 0) { P.gs[P.si] = fn[FN.ansStep]; P.si = (P.si + 1) % N; if (P.sn < N) P.sn++; } if (fn[FN.ansDraw] >= 0) { P.dr[P.di] = fn[FN.ansDraw]; P.di = (P.di + 1) % N; if (P.dn < N) P.dn++; } if (fn[FN.ansVis] >= 0) { P.vs[P.vi] = fn[FN.ansVis]; P.vi = (P.vi + 1) % N; if (P.vn < N) P.vn++; } if (fn[FN.ansPip] >= 0) { P.wp[P.wi] = fn[FN.ansPip]; P.wi = (P.wi + 1) % N; if (P.wn < N) P.wn++; } } // dr: the draw's own pass (ms), build 132; wp (build 198): the bird camera's window's pass // gs: the GPU's ms a step (a frame's GPU time over its steps), for the pacer
  function stat(P, a, n, q) { const s = P.sort; for (let i = 0; i < n; i++) { const v = a[i]; let j = i; while (j > 0 && s[j - 1] > v) { s[j] = s[j - 1]; j--; } s[j] = v; } return n ? s[Math.min(n - 1, Math.floor(q * (n - 1)))] : 0; } // a quantile, with no allocation
  function mid(P, a, n, out, o) { const s = P.sort; for (let i = 0; i < n; i++) { const v = a[i]; let j = i; while (j > 0 && s[j - 1] > v) { s[j] = s[j - 1]; j--; } s[j] = v; } out[o] = n ? s[n >> 1] : 0; } // the median into out[o], with no allocation: the usual value, which a burst of heavy frames does not move
  function mean(a, n, out, o) { let s = 0; for (let i = 0; i < n; i++) s += a[i]; out[o] = n ? s / n : 0; } // into out[o]: a return would box the number
  const TOP = 35, TAN = '#c08a45', LEAF = '#d8981f'; // the graph's height in ms, and two of its colors. Build 312 (Tony, 2026-12-29, to its picture: "Build it"): strokes of ink on the panel's paper, the CPU's share in tan, a late one in red, and the aim a line of gold (shell.html has the same for the legend)
  const KEYS = [['frame', 'Frame'], ['cpu', 'CPU'], ['late', 'Late'], ['line', 'Aim']]; // the legend, each with its number
  function attach(P, $) { // the monitor's places in the options (shell.html)
    P.box = $('opts'); P.cv = $('perfGraph'); P.fps = $('perfFps'); P.list = $('perfList'); P.snd = $('perfSound'); const k = $('perfKey'); if (!P.box || !P.cv || !P.fps || !P.list || !P.snd || !k) { P.box = null; return; }
    P.key = {}; for (const [n, t] of KEYS) { const e = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b'); i.className = n; e.appendChild(i); e.appendChild(document.createTextNode(t + ' ')); e.appendChild(b); k.appendChild(e); P.key[n] = b; }
    $('perfBuild').textContent = 'Build ' + FBF.BUILD.id;
  }
  const open = (el) => !el.closest('section').hidden, put = (el, t) => { if (el.textContent !== t) el.textContent = t; }, whole = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
  function graph(P, per) { // the last frames, a bar each: its time from the frame before, and its CPU time in front of it
    const x = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height, u = H / TOP, w = W / N, y = H - per * u; x.clearRect(0, 0, W, H); const T = FBF.tone, col = T.css(T.PAINTS.ink, 0.74), red = T.css(T.PAINTS.red), b = 0.68 * w; // (a hair of paper stays between two strokes)
    for (let j = 0; j < P.filled; j++) { const k = (P.i - P.filled + j + N) % N, f = Math.min(H, P.iv[k] * u), c = Math.min(f, P.cpu[k] * u), bx = j * w; x.fillStyle = P.late[k] ? red : col; x.fillRect(bx, H - f, b, f - c); x.fillStyle = TAN; x.fillRect(bx, H - c, b, c); }
    x.fillStyle = LEAF; x.fillRect(0, y - 2, W, 4); x.fillStyle = T.css(T.PAINTS.ink, 0.9); x.fillRect(0, H - 3, W, 3);
  }
  function lines(P, G, now, t) { // the Graphics tab: a word is a heading, a pair is a name and its value. t: the frame's means (show)
    const C = G.C, Q = G.Q, E = G.E, R = G.R, d = R ? FBF.render.facts(R) : null, dpr = window.devicePixelRatio || 1, rc = G.pipRect, ago = (at) => ((now - at) / 1000).toFixed(0) + ' s ago', n = P.filled;
    return ['Picture', ['Resolution', G.canvas.width + ' x ' + G.canvas.height + ' px'], ['Pixel scale', Math.min(dpr, 3).toFixed(2) + 'x' + (dpr > 3 ? ' (the screen has ' + dpr.toFixed(2) + 'x)' : '')], ['Small viewport', rc.w > 1 ? rc.w + ' x ' + rc.h + ' px' : 'off'],
      ['Screen', Math.round(1000 / Q.period) + ' Hz, ' + (Q.N > 1 ? 'a picture every ' + Q.N + ' refreshes' : 'a picture every refresh')], ['GPU', G.gpu ? G.gpu.name : 'no WebGPU here'], ['Colors and depth', G.gpu ? G.gpu.fmt + ', ' + (d ? d.depth : '') : ''],
      ['Samples a pixel', d ? d.samples + ', the shadow ' + d.shadeSamples : ''], ['Shadow', d && d.shade ? d.shade + ' x ' + d.shade + ' px' : 'off'], ['Plane', d ? whole(d.sticks) + ' sticks, ' + whole(d.squares) + ' paper squares' : ''], ['World', d ? whole(d.tris) + ' triangles' : ''],
      'Time', ['Frame', t.iv.toFixed(1) + ' ms'], ['Late frames', t.late + ' of ' + n], ['CPU', t.cpu.toFixed(2) + ' ms a frame'], ['CPU, 95% under', stat(P, P.cpu, n, 0.95).toFixed(2) + ' ms'], ['GPU', P.gn ? t.gpu.toFixed(2) + ' ms a frame' : 'gives no times'],
      ['GPU, the picture', P.dn ? t.draw.toFixed(2) + ' ms' : 'gives no times'], ['GPU, small viewport', P.wn ? t.win.toFixed(2) + ' ms' : 'gives no times'], ['Waits for the GPU', String(Q.skipped)],
      ['GPU answer', stat(P, P.ansF, P.an, 0.5) + ' frames, ' + stat(P, P.ansMs, P.an, 0.5).toFixed(1) + ' ms'], ['Slowest answer', stat(P, P.ansF, P.an, 1) + ' frames'], ['Answers on the way', String(G.inFlight)],
      'Simulation', ['Game time', Math.round(P.rate * 100) + '%' + (C.paused ? ', paused' : '')], ['Steps a frame', n ? (t.steps / n).toFixed(2) : '0'], ['Step', whole(C.k)], ['Joints', E ? whole(E.n) : ''], ['GPU jobs a step', E ? whole(E.everyStep) : ''],
      ['Snapshot', G.snapTime ? ago(G.snapTime) : 'none'], ['Saved', G.saveTime ? ago(G.saveTime) : FBF.store.ready() ? 'not yet' : 'no storage'], ['GPU resets', String(G.lostCount || 0)]];
  }
  function write(P, L) { // the rows are made one time. After that only a value that changed is written
    if (!P.rows) P.rows = L.map((r) => { if (typeof r === 'string') { const h = document.createElement('h3'); h.textContent = r; P.list.appendChild(h); return null; } const e = document.createElement('div'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = r[0]; e.appendChild(s); e.appendChild(b); P.list.appendChild(e); return b; });
    for (let i = 0; i < L.length; i++) if (P.rows[i]) put(P.rows[i], L[i][1]);
  }
  function show(P, G, fn) { // four times a second while the options are open (the frame's time at fn[FN.now])
    const now = fn[FN.now];
    if (!P.box || P.box.hidden || now - P.last < 250) return;
    const C = G.C; if (now - P.last > 1000) { P.ideal0 = C.ideal; P.target0 = C.target; } // the options were shut: the game time's rate counts from now
    P.last = now; const di = C.ideal - P.ideal0; if (di > 0.05) { P.rate = (C.target - P.target0) / di; P.ideal0 = C.ideal; P.target0 = C.target; }
    if (open(P.snd)) { put(P.snd, FBF.hear.line() + '\n' + FBF.music.line()); return; } // build 226: what the sound costs. Build 228: where the music stands
    const game = open(P.cv), list = open(P.list); if (!game && !list) return;
    const n = P.filled, m = P.mo, t = { iv: 0, cpu: 0, gpu: 0, draw: 0, win: 0, late: 0, steps: 0 }; mean(P.iv, n, m, 0); t.iv = m[0]; mean(P.cpu, n, m, 0); t.cpu = m[0]; for (let j = 0; j < n; j++) { t.late += P.late[j]; t.steps += P.steps[j]; }
    if (game) { const per = G.Q.period * G.Q.N; graph(P, per); put(P.fps, (t.iv > 0 ? Math.round(1000 / t.iv) : 0) + ' fps'); put(P.key.frame, t.iv.toFixed(1) + ' ms'); put(P.key.cpu, t.cpu.toFixed(2) + ' ms'); put(P.key.late, t.late + ' of ' + n); put(P.key.line, per.toFixed(1) + ' ms'); return; }
    mean(P.gpu, P.gn, m, 0); t.gpu = m[0]; mean(P.dr, P.dn, m, 0); t.draw = m[0]; mean(P.wp, P.wn, m, 0); t.win = m[0]; // win (build 198): the bird camera's window's pass
    write(P, lines(P, G, now, t));
  }
  const WAYS = ['in free flight', 'in the air, all of the solve', 'on the ground', 'on the ground, all of the solve', 'in pairs of steps'];
  function way(P, w, hard, k, ms, draw, now, pairs) { // build 247 (Tony, 2026-12-25, 21:55: "Do a perf scan."): what a step costs by the kind of its frame's last step: w its word 71 (proc/keeper.js's calm), hard: it touched. For each: its frames, its steps, the GPU's time for them (ms), the GPU's time for the pictures (ms) and the real time (ms)
    const a = P.ways, o = 5 * (2 * pairs === k ? 4 : w > 0.5 && w < 1.5 ? 0 : w > 1.5 && (w < 2.5 || !hard) ? 2 : hard ? 3 : 1), d = now - P.wayAt; P.wayAt = now; a[o]++; a[o + 1] += k; if (ms >= 0) a[o + 2] += ms; if (draw >= 0) a[o + 3] += draw; if (d > 0 && d < 200) a[o + 4] += d;
  }
  // build 315: hold, the refreshes in which the game lost time, by the reason (proc/main.js's submit and frame); lat, after how many refreshes the steps' answers came (0 to 5 and more)
  const HELD = ['with no room on the GPU', 'for an answer', 'for a read of the plane', 'behind four pictures'];
  function held(P, why) { P.hold[why]++; }
  function told(P, d) { P.lat[d > 0 ? Math.min(5, d) : 0]++; }
  function heldLine(P) { const a = HELD.map((t, i) => (P.hold[i] > 0 ? P.hold[i] + ' ' + t : '')).filter(Boolean).join(', '), n = P.lat.reduce((x, y) => x + y, 0); return 'refreshes that lost game time: ' + (a || 'none') + ' | the steps\' answers came after ' + (n ? Array.from(P.lat).map((x, i) => (x > 0 ? i + (i === 5 ? ' or more' : '') + ': ' + (100 * x / n).toFixed(0) + '%' : '')).filter(Boolean).join(', ') + ' (refreshes)' : 'none'); }
  function waysClear(P) { P.ways.fill(0); P.hold.fill(0); P.lat.fill(0); }
  function waysLine(P) { const a = P.ways, out = []; for (let i = 0; i < 5; i++) { const o = 5 * i; if (a[o] > 5) out.push(WAYS[i] + ' ' + (a[o + 2] / a[o + 1]).toFixed(2) + ' ms a step (' + a[o + 1] + ' steps, ' + (a[o + 4] > 0 ? (1000 * a[o + 1] / a[o + 4]).toFixed(0) : '?') + ' a second, the GPU ' + ((a[o + 2] + a[o + 3]) / a[o]).toFixed(1) + ' ms a frame)'); } return out.join(', '); }
  function record(P, cap) { P.rec = { rows: new Float32Array(cap * 8), cap: cap, k: 0, t0: performance.now() }; } // the bench's per-frame rows: time, interval, CPU, steps, late
  // Build 348: the pace second by second, while a test asks for it (tr). In Tony's log of build 337 the whole plane's wreck made 21 steps a second of 12.7 ms each. That is a quarter of his GPU's time, and no line said what the rest of the time went to: the pictures, the page's own work, or a wait
  const TW = 12;
  function trace(P, on) { P.tr = on ? { n: 0, a: new Float32Array(TW * 6000) } : null; }
  function refresh(P, G, js, k, drew) { // after each refresh: js its own work on the page (ms), k the steps that it sent, drew: 1 with a picture
    const R = P.tr, Q = G.Q, a = R.a, o = TW * R.n, fn = G.fn; if (o + TW > a.length) return; R.n++; a[o] = 1000 * Q.sdt; a[o + 1] = js; a[o + 2] = k; a[o + 3] = drew; a[o + 4] = G.C.flat ? FBF.TIME.rate * fn[FN.scale] : fn[FN.pace]; a[o + 5] = 100 * fn[FN.scale]; a[o + 6] = FBF.pacer.priceOf(Q, Q.kind); a[o + 7] = FBF.pacer.room(Q); a[o + 8] = Q.wait; a[o + 9] = 100 * Q.load; a[o + 10] = P.busy; a[o + 11] = Q.kind;
  }
  const TRACED = 'refreshes/pictures/steps/steps that the clock asked for/the clock\'s speed (%)/a step\'s price (ms)/its room in a refresh (ms)/the wait for the GPU (ms)/the share of the speed that fits (%)/the GPU\'s work (ms)/the page\'s own work a refresh (ms, 95% under)';
  function traceLine(P) { // by the second of real time
    const R = P.tr; if (!R || R.n < 2) return ''; const a = R.a, out = []; let i = 0; while (i < R.n && out.length < 60) { const m = new Float64Array(TW), js = []; let t = 0, n = 0; const b0 = a[TW * i + 10]; for (; i < R.n && t < 1000; i++) { const o = TW * i; t += a[o]; n++; for (let c = 2; c < 10; c++) m[c] += a[o + c]; js.push(a[o + 1]); } js.sort((x, y) => x - y); const s = t / 1000, d = (c, k) => (m[c] / n).toFixed(k); if (s < 0.3) break;
      out.push([(n / s).toFixed(0), (m[3] / s).toFixed(0), (m[2] / s).toFixed(0), d(4, 0), d(5, 0), d(6, 1), d(7, 1), d(8, 1), d(9, 0), ((a[TW * (i - 1) + 10] - b0) / s).toFixed(0), js[n >> 1].toFixed(1) + ' (' + js[Math.min(n - 1, Math.floor(0.95 * n))].toFixed(1) + ')'].join('/')); }
    return 'by the second (' + TRACED + '): ' + out.join(' | ');
  }
  return { make: make, trace: trace, refresh: refresh, traceLine: traceLine, way: way, held: held, told: told, heldLine: heldLine, waysClear: waysClear, waysLine: waysLine, frame: frame, answer: answer, attach: attach, show: show, record: record, stat: stat, mean: mean, mid: mid };
})();
