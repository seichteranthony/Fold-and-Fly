// The clicky pen as parts of a gun (its card: proc/cards.js's KINDS.pen). Tony, 2026-12-30, 14:04: "Draw it / Clicky pen also increases damage with the parts in it.", and 14:31, on the drawing: "Build it".
// The spider takes the pen apart and builds the gun out of it: the tube, the clip and the refill are the frame in place of matches and pencils, so the gun goes up for no parts once, and the pen's spring pulls along with the band. What the spring adds to a shot follows from PHYS.pen (proc/gunner.js's click), so it helps a light gun most.
// Here is only how such a gun looks (proc/gunlook.js draws it).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.clickypen = (function () {
  'use strict';
  const TUBE = [0.24, 0.50, 0.74], TIN = [0.74, 0.76, 0.80], WIRE = [0.80, 0.83, 0.87], INK = [0.12, 0.11, 0.10], LOOKS = new Map();
  function look(L) { let o = LOOKS.get(L); if (!o) LOOKS.set(L, o = Object.assign({}, L, { wood: [TUBE, L.wood[1] + 0.3], och: [TUBE, L.och[1]], red: [TIN, L.red[1]] })); return o; } // the figure's look L (proc/gunlook.js's LOOK) with the pen's stuff in place of the wood, the pencils and the match heads
  function coil(dab, a, b, from, to, r, n, w) { // the pen's spring from the share `from` to the share `to` of the way from a to b (m, in the figure's frame): n turns of the radius r (m), of wire w (mm) thick. dab: a stroke on top of the figure
    const d = [0, 1, 2].map((i) => b[i] - a[i]), l = Math.hypot(d[0], d[1], d[2]) || 1e-6, u = d.map((v) => v / l), h = Math.hypot(u[0], u[1]), x = h > 1e-3 ? [u[1] / h, -u[0] / h, 0] : [1, 0, 0], y = [u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]], m = 7 * n;
    let p = null; for (let i = 0; i <= m; i++) { const t = i / m, g = 2 * Math.PI * n * t, c = r * Math.cos(g), s = r * Math.sin(g), q = [0, 1, 2].map((k) => a[k] + (from + (to - from) * t) * d[k] + c * x[k] + s * y[k]); if (p) { dab(p, 1.6 * w, q, 1.6 * w, INK, 0.006); dab(p, w, q, w, WIRE, 0.009); } p = q; } }
  return { look: look, coil: coil };
})();
