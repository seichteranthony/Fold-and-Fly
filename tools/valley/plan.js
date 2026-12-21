// plan.js: a plan view of a stretch of the valley from valley.js: heights and kinds on a grid, for plan_draw.py
// Usage: node plan.js OUTDIR. Writes z.f32, kind.u8, meta.json and trees.json.
'use strict';
const V = require('./valley.js'), fs = require('fs'), path = require('path');
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
const SEED = 7, plan = [['crevasse', 500], ['farm', 900], ['canyon', 900], ['wide', 900]];
const Vv = V.make(SEED, plan, { blend: 160 });
const M = 2.5; // m a pixel
let xmin = Infinity, xmax = -Infinity; for (let i = 0; i < Vv.n; i++) { xmin = Math.min(xmin, Vv.ax[i]); xmax = Math.max(xmax, Vv.ax[i]); }
const X0 = Math.floor(xmin - 480), X1 = Math.ceil(xmax + 480), Y0 = 0, Y1 = Math.floor(Vv.ay[Vv.n - 1]);
const W = Math.round((X1 - X0) / M), H = Math.round((Y1 - Y0) / M);
const z = new Float32Array(W * H), kind = new Uint8Array(W * H), K = { floor: 1, water: 2, wall: 3, cliff: 4, bench: 5, farm: 6, rim: 7 };
let hint = 0;
for (let r = 0; r < H; r++) { const y = Y1 - (r + 0.5) * M; // north (downstream) at the top
  for (let c = 0; c < W; c++) { const x = X0 + (c + 0.5) * M, q = V.toSU(Vv, x, y, hint); hint = q.i; const h = V.height(Vv, q.s, q.u, V.desert(Vv, x, y)); z[r * W + c] = h.z; kind[r * W + c] = K[h.kind] || 0; } }
// trees: a jittered grid of 7 m, kept on the floor, benches and gentle walls by the stretch's density and a grove noise (meadows and groves)
const trees = [];
for (let y = Y0 + 4; y < Y1; y += 7) for (let x = X0; x < X1; x += 7) {
  const jx = x + 6 * V.hash2(Math.round(x), Math.round(y), 31), jy = y + 6 * V.hash2(Math.round(x), Math.round(y), 37), q = V.toSU(Vv, jx, jy, Math.round(jy / Vv.DS));
  if (q.s < 0 || q.s > Vv.L) continue; const h = V.height(Vv, q.s, q.u, V.desert(Vv, jx, jy)); if (h.kind === 'rim' || h.kind === 'water' || h.kind === 'cliff' || h.kind === 'farm' || h.slope > 32) continue;
  const i = Math.max(0, Math.min(Vv.n - 1, Math.round(q.s / Vv.DS))), grove = 0.5 + 0.8 * V.fbm(jx / 120, jy / 120, 77, 3), p = Vv.trees[i] * V.clamp(grove, 0, 1.2);
  const near = Math.abs(q.u - Vv.c[i]) < Vv.w[i] * 2.5 ? 0.35 : 0; // a fringe of trees along the stream
  if (V.hash2(Math.round(jx * 3), Math.round(jy * 3), 41) < p * 0.85 + near) trees.push([+jx.toFixed(1), +jy.toFixed(1), +(3 + 2.5 * V.hash2(Math.round(jx), 3, 43)).toFixed(1)]);
}
fs.writeFileSync(path.join(dir, 'z.f32'), Buffer.from(z.buffer)); fs.writeFileSync(path.join(dir, 'kind.u8'), Buffer.from(kind.buffer));
const marks = Vv.st.map((r) => { const i = Math.round(((r.a + r.b) / 2) / Vv.DS); return { name: r.name, x: Vv.ax[i], y: Vv.ay[i] }; });
fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ W: W, H: H, M: M, X0: X0, Y1: Y1, marks: marks, axis: Array.from({ length: Math.floor(Vv.n / 10) }, (_, k) => [Vv.ax[k * 10], Vv.ay[k * 10]]) }));
fs.writeFileSync(path.join(dir, 'trees.json'), JSON.stringify(trees));
console.log('grid', W, 'x', H, 'trees', trees.length, 'length', Vv.L, 'm');
