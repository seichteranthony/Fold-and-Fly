// The altitude's scale as one line. Tony, 2026-12-26, on build 260: "The coil scale should appear to be the one line". 2026-12-15: "On the left margin, altitude bar caligraph looping around the number right of the flourish pip. The coils travel like a barber pole, and the up/down look
// is basically the fine up/down feedback, so in a fast fall it's scribbling, but in level flight it stops."
// - One stroke from end to end: it comes down from the wing's corner, curls, goes once round the number, curls again, and runs out along the ground. No part of it lies on another part: a coil is the line itself, wound up, and where the winding ends the line is straight again
// - It stands almost hard against the side of the screen, and everything of it that winds does so on its right (Tony, 2026-12-26, on build 261: "It's meant to be almost hard against the side.")
// - The curls next to the number travel with the climb and the sink. In level flight a few small ones stand still. In a climb they grow under the number, in a fall over it, up to a scribble, and the line ahead of the number is pulled straight
// - It is drawn anew when something of it moved by a third of a px. Its points and its outline are plain numbers in arrays that stay, so a picture makes no text for the page and leaves no waste
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.coil = (function () {
  'use strict';
  const Q = FBF.quill, WIDTH = 66, LEFT = 5, FOOT = 12, PITCH = 11, LAP = 5, FINE = 22, ARM = 34, SIT = 22, TURN = 11, FADE = 10, SWELL = 60; // px: how wide the picture is, how much of it lies left of the line, how high over the picture's lower end the ground is; one coil; coils after which the scribble comes round again; points of a coil; how far over the number's middle its loop begins, and how far that middle stands over the ground at 0 m; how high over the ground the line turns into it; over how much of its way the line comes out of the wing's stroke, and over how much it gets as wide as it is after a thinner one. The numbers are Claude's
  const MOST = 3000, X = new Float64Array(MOST), Y = new Float64Array(MOST), T = new Float64Array(MOST), H = new Float64Array(MOST), A = new Float64Array(MOST), TH = new Float64Array(MOST); let n = 0; // the points, their place along the scale, half their width, how far the line is wound there, and how thin it gets
  const smooth = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v)), bend = (t) => 1.6 * Math.pow(Math.sin(1.7 * Math.PI * t), 2); // how far the line swings away from the screen's side (px) at the share t of its way
  const K = 0.85, UP = 8 * K, DOWN = 5 * K, RING = Q.even(Q.curve('M-3.8 -8C-4 7 9 17.4 27 17C46 16.4 58 9 57.4 -1C56.8 -12 43 -17.6 26 -16.6C9 -15.6 -2.6 -8 -4.4 5').map((p) => [K * (p[0] + 4.4), K * p[1]]), 2); // once round the number, from the line's middle, all of it on the right of the line
  const press = (t, tall) => 4.12 * (0.79 + 0.21 * Math.cos(3.4 * Math.PI * t / tall)); // how hard the brush lies on the straight line (px)
  const put = (x, y, t, w, a, th) => { X[n] = x; Y[n] = y; T[n] = t; H[n] = 0.5 * w; A[n] = a; TH[n] = th; n++; };
  // The line's points. tall: the picture's height, q: where the number stands (px from its top), z: the climb (m/s), c: how far the coils went (px), thin: how wide the wing's stroke is where it runs on as this line, over its width on a phone that stands up. The line swells from there to its own width
  function trace(tall, q, z, c, thin) {
    n = 0; const end = tall - FOOT - TURN, g = Math.abs(z), s = Math.max(-1, Math.min(1, z / 0.8)), wild = 1 - Math.exp(-g / 3);
    const run = (t0, t1, side) => { // the line from t0 to t1. side -1: over the number, 1: under it. Its lean to the loop, and its winding
      const m = Math.max(0, side * s), calm = side * s < 0 ? 1 + side * s : 1, a0 = 5 * calm, big = a0 + (5.4 + 2.4 * wild - a0) * m, L = (26 + (12 + 9 * Math.min(g, 9)) * m) * (0.4 + 0.6 * calm); let t = t0;
      for (;;) { const u = side < 0 ? q - 13 - t : t - q - 14, a = u <= 0 || u >= L ? 0 : big * smooth(u / 6) * (1 - 0.35 * m * u / L) * smooth((L - u) / 13) * (side < 0 ? smooth((t - 6) / 20) : smooth((t1 - t) / 14)), tight = big > 0.3 ? smooth((u + 9) / 9) * smooth((L + 8 - u) / 14) * Math.min(1, big / 4) : 0; // the brush lifts a little before it winds, so where a curl begins there is no blot
        let x = bend(t / tall), y = t;
        if (a > 0) { const f = 2 * Math.PI * (t - c) / PITCH, k = f / LAP; x += a * (1 + m * (0.21 * Math.sin(k + 1) + 0.17 * Math.sin(2 * k))) * (1 + Math.sin(f)) + 0.17 * m * a * (1 + Math.sin(2 * k + 2)); y += 0.88 * a * (1 + 0.2 * m * Math.sin(k + 4)) * Math.cos(f + 0.5 * m); }
        let w = press(t, tall) * (1 - 0.45 * tight); if (side > 0) w += (3.85 - w) * smooth((t - t1 + 12) / 12); if (thin < 1) w *= thin + (1 - thin) * smooth(t / SWELL); put(x, y, t, w, a, 0.3 - 0.12 * tight); if (t >= t1) break; t = Math.min(t1, t + (a > 0.05 || (u > -1.5 && u < L) ? PITCH / FINE : 2.5)); }
    };
    run(0, q - UP, -1); const x0 = bend(q / tall), N = RING.length - 1, b0 = X[n - 1] - x0 - RING[0][0], w0 = press(q, tall); for (let i = 1; i < N; i++) { const e = Math.min(1, i / 12, (N - i) / 12); put(x0 + RING[i][0] + b0 * Math.max(0, 1 - i / 8), q + RING[i][1], q, w0 + (3.7 - w0) * e, 9, 0.24); } run(q + DOWN, end, 1); return n;
  }
  function ends(tall) { const x = bend(1 - (FOOT + TURN) / tall), y = tall - FOOT; return Q.stroke('M' + x + ' ' + (y - TURN) + 'C' + x + ' ' + (y - 4) + ' ' + (x + 2) + ' ' + (y + 0.6) + ' ' + (x + 11) + ' ' + y + 'C' + (x + 22) + ' ' + (y - 1.4) + ' ' + (x + 36) + ' ' + (y + 2.2) + ' 56 ' + (y - 1.4), 3.85, { seed: 91, thin: 0.3, dry: 0.42, land: 0, lift: 20, rough: 0.07, streak: 3 }); } // the ground, the same line's last way
  const share = (A, u) => 1 - Math.pow(1 - A, u); // how much ink a stroke still lays when the share u of it is left, so that share(A, u) and share(A, 1 - u) on top of each other are as dark as A alone
  function make(cv, tall, ink, A, paper, thin) { // ink and A: the ink's color (render/tone.js) and how much of it stands on the picture. thin: as for trace. The wing's picture is that much smaller too, and so is the way over which its stroke fades out
    const k = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(WIDTH * k); cv.height = Math.round(tall * k); cv.style.width = WIDTH + 'px'; cv.style.height = tall + 'px'; const x = cv.getContext && cv.getContext('2d'); if (!x || typeof Path2D !== 'function') return null;
    const fade = x.createLinearGradient(0, 0, 0, FADE * thin), n = 16; for (let i = 0; i <= n; i++) fade.addColorStop(i / n, FBF.tone.css(ink, share(A, i / n).toFixed(4))); // the wing's stroke fades out over the same way (render/dials.js), so no seam shows
    return { cv: cv, x: x, k: k, tall: tall, thin: thin, fade: fade, paper: paper, end: new Path2D(ends(tall)) };
  }
  const side = (g, i, h, first) => { // the outline's next point: h px to the side of point i
     const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : i, dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.sqrt(dx * dx + dy * dy) || 1; const x = X[i] - dy / l * h, y = Y[i] + dx / l * h; if (first) g.moveTo(x, y); else g.lineTo(x, y); };
  function draw(M, q, z, c) {
    trace(M.tall, q, z, c, M.thin); const g = M.x, x0 = bend(q / M.tall); for (let i = 0; i < n; i++) { const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : i; H[i] *= Q.nib(X[b] - X[a], Y[b] - Y[a], TH[i]); }
    g.setTransform(M.k, 0, 0, M.k, M.k * LEFT, 0); g.clearRect(-LEFT, 0, WIDTH, M.tall); g.fillStyle = M.paper; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(x0 + 31.4 * K, q, 29 * K, 16 * K, 0, 0, 2 * Math.PI); g.fill(); g.fillStyle = M.fade; g.globalAlpha = 1; const L = new Path2D(M.end);
    const rough = (i, s) => 1 + (0.07 * Math.sin(0.31 * T[i] + 2.1 * s) + 0.05 * Math.sin(0.83 * T[i] + s)) * smooth(T[i] / 30); for (let i = 0; i < n; i++) side(L, i, H[i] * rough(i, 1), i === 0); for (let i = n - 1; i >= 0; i--) side(L, i, -H[i] * rough(i, -1)); L.closePath();
    for (let k = 0, i = 0; k < 12; k++) { const t0 = 9 + k * 37 + 11 * Math.sin(5 * k), t1 = t0 + 12 + 7 * Math.sin(3 * k), u = 0.55 * Math.sin(7 * k + 1); while (i < n && (T[i] < t0 || A[i] > 0)) i++; let j = i; while (j < n && T[j] <= t1 && A[j] === 0) j++; if (j - i < 4 || T[i] > t0 + 3) continue; for (let p = i; p < j; p++) side(L, p, H[p] * (u - 0.13 * Math.sin(Math.PI * (p - i) / (j - i - 1))), p === i); for (let p = j - 1; p >= i; p--) side(L, p, H[p] * (u + 0.13 * Math.sin(Math.PI * (p - i) / (j - i - 1)))); L.closePath(); } // the light streaks of a dry brush, where the line is straight. They run round the other way, so they are holes
    g.fill(L);
  }
  return { make: make, draw: draw, trace: trace, bend: bend, X: X, Y: Y, WIDTH: WIDTH, LEFT: LEFT, FOOT: FOOT, PITCH: PITCH, LAP: LAP, ARM: ARM, SIT: SIT, FADE: FADE, share: share };
})();
