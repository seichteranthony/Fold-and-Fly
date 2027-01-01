// The beads of the wound rubber band round the instruments (render/dials.js). Tony, 2026-12-31: "The rubber band top left should bead up like a tight spun band up with total engine charge, it currently shows empty."
// - A rubber motor that is wound does this: first the band turns to a rope, then a row of small knots runs along it, and past that a second row, in which the small knots wind up to large ones. So with no charge the band is a plain smooth cord. The first row comes round clockwise from the twist under the ring and closes at 100%, and the second row goes the same way from there to 200%
// - The charge is that of all engines together: 100% is a full band on each engine that stands
// - The knots lie on a canvas of their own over the still cord, and they are drawn anew only when the row came on by a quarter of a knot
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.beads = (function () {
  'use strict';
  const ROWS = [{ n: 66, along: 0.62, wide: 9.4, grow: 5 }, { n: 38, along: 0.66, wide: 12.2, grow: 3 }], PART = 4, ROPE = 0.12, TWIST = 5.2, LEAN = [0.5, 0.42], FOLDS = [[0.05], [-0.42, 0, 0.42]], EDGE = '#6f4a22', FOLD = '#5a3917'; // for each row: how many knots go round, half a knot's length over their distance, a knot's width (px of the round piece), and over how many knots the row's front swells from the cord to a knot. The parts of a knot in which the front moves; the charge at which the cord is a rope all the way, and px from one turn of the rope to the next. The numbers are Claude's
  const row = (c, i) => Math.round(PART * ROWS[i].n * Math.max(0, Math.min(1, c - i))) / PART; // how many knots of row i the charge c makes
  const smooth = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
  function make(cv, P, x0, y0, w, h, k) { // cv: the canvas, whose left upper corner is the point x0, y0 of the round piece and which is w by h of its px large, with k of its own px for each. P: the cord's middle line, from the twist round to the twist
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const x = cv.getContext && cv.getContext('2d'); if (!x) return null;
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = L[L.length - 1];
    const on = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]), a = P[i - 1], b = P[i]; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    const paint = (r) => { const g = x.createRadialGradient(-0.30 * r, -0.36 * r, 0.05 * r, -0.05 * r, -0.08 * r, 1.12 * r); g.addColorStop(0, '#f9dfb8'); g.addColorStop(0.3, '#e3b981'); g.addColorStop(0.62, '#cd9f66'); g.addColorStop(1, '#96632f'); return g; }; // the light falls from the upper left, as on all of the piece
    return { x: x, k: k, x0: x0, y0: y0, w: w, h: h, all: all, rope: Array.from({ length: Math.floor(all / TWIST) }, (_, i) => on((i + 0.5) * TWIST)), rows: ROWS.map((R) => Array.from({ length: R.n }, (_, i) => on((i + 0.5) * all / R.n))), paint: ROWS.map((R) => paint(0.5 * R.wide)), key: '' };
  }
  function draw(M, c) { // the cord at the charge c (1: full, 2: the most). True when it drew
    const a = row(c, 0), b = row(c, 1), t = Math.round(10 * Math.min(1, c / ROPE)) / 10, key = a + ' ' + b + ' ' + t; if (key === M.key) return false; M.key = key; const x = M.x, k = M.k, step = M.all / ROWS[0].n;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, M.w, M.h); x.lineCap = 'round';
    if (t > 0 && a < ROWS[0].n) { x.setTransform(k, 0, 0, k, -k * M.x0, -k * M.y0); x.strokeStyle = FOLD; x.globalAlpha = 0.8 * t; x.lineWidth = 0.95; x.beginPath(); for (let i = 0; i < M.rope.length; i++) { if ((i + 0.5) * TWIST < (a - 1) * step) continue; const p = M.rope[i], u = p[2] + 0.95, dx = 2.9 * Math.cos(u), dy = 2.9 * Math.sin(u); x.moveTo(p[0] - dx, p[1] - dy); x.lineTo(p[0] + dx, p[1] + dy); } x.stroke(); x.globalAlpha = 1; } // the two strands of the rope
    for (let r = 0; r < 2; r++) { const R = ROWS[r], n = r ? b : a, from = r ? 0 : b < ROWS[1].n ? b * ROWS[0].n / ROWS[1].n - 1.8 : ROWS[0].n, half = R.along * M.all / R.n, thin = r ? ROWS[0].wide : 5.2;
      for (let i = 0; i < n; i++) { if (i < from) continue; const p = M.rows[r][i], g = n >= R.n ? 1 : smooth((n - i) / R.grow), ry = 0.5 * (thin + (R.wide - thin) * g), rx = half * (0.7 + 0.3 * g), lean = p[2] - LEAN[r]; // (the row's front is small, and each knot lies over the one before it)
        x.setTransform(k, 0, 0, k, k * (p[0] - M.x0), k * (p[1] - M.y0)); x.fillStyle = EDGE; x.beginPath(); x.ellipse(0, 0, rx, ry, lean, 0, 7); x.fill(); x.fillStyle = M.paint[r]; x.beginPath(); x.ellipse(0, 0, rx - 0.85, ry - 0.85, lean, 0, 7); x.fill();
        x.strokeStyle = FOLD; x.globalAlpha = (r ? 0.62 : 0.5) * g; x.lineWidth = r ? 0.95 : 0.8; x.beginPath(); const ux = Math.cos(p[2]), uy = Math.sin(p[2]), vx = Math.cos(p[2] + 1.05), vy = Math.sin(p[2] + 1.05); for (const o of FOLDS[r]) { const q = o * rx, d = ry * (o ? 0.6 : 0.74), m = 0.16 * rx; x.moveTo(q * ux - d * vx, q * uy - d * vy); x.quadraticCurveTo((q + m) * ux, (q + m) * uy, q * ux + d * vx, q * uy + d * vy); } x.stroke(); x.globalAlpha = 1; } } // a large knot is small ones wound up, so their folds show in it
    return true;
  }
  return { ROWS: ROWS, row: row, make: make, draw: draw };
})();
