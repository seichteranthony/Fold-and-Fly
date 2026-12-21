// Small one-hull planes as designs of their own, with the auto trim (build 163): weight, margin, the least pull that holds the height, the flight on the game's pull, and the glide.
// Usage: node tools/small_planes.js '[{"half":4,"tailHalf":2,"keel":9,"keelMin":9}, ...]'   (each entry changes the one hull's numbers: the wing's bays a side, the tail's bays a side, the keel's bays ahead of the wing)
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/trim.js']), PHYS = F.PHYS, D = F.D2R, g = PHYS.g;
const base = { name: 'x', props: 1, single: true, windows: 0, rows: 2, flat: 1, strutAt: 6, dih: [7, 7], sweep: 14, inc: 4, tailArm: 3, tailChord: 2, finRows: 1, bands: 26 };
const mk = (o) => { const B = F.grow.plane(Object.assign({}, base, o)), St = F.frame.make(B), Air = F.air.make(B, St); return { B, St, Air }; };
const W0 = mk({ half: 6, tailHalf: 3, keel: 11, keelMin: 11 }), pull0 = F.air.level(W0.Air.L, W0.St.mass * g, { cg: [0, 0, 0], zs: F.grown.props(W0.St, null).map((j) => W0.St.pos[j * 4 + 2]) }).pull;
console.log('the game\'s pull', (pull0 * 1000).toFixed(1), 'mN (the whole plane,', (W0.St.mass * 1000).toFixed(1), 'g, level at 3.56 m/s)');
for (const o of JSON.parse(process.argv[2])) {
  try {
    const X = mk(o), St = X.St, n = St.n, P = St.pos, Tr = F.trim.make(St, X.Air), b = F.grown.whole(St), im = F.grown.image(St, b), sx = { on: b, c: im.c, M: im.M, mrk: im.mrk };
    let xs = 0, y0 = -9, y1 = 9; for (let i = 0; i < n; i++) { xs = Math.max(xs, Math.abs(P[i * 4])); y0 = Math.max(y0, P[i * 4 + 1]); y1 = Math.min(y1, P[i * 4 + 1]); }
    const on = F.trim.solve(Tr, sx, pull0), gl = F.trim.solve(Tr, sx, 0);
    let lo = 0, hi = 2 * pull0; for (let k = 0; k < 14; k++) { const mid = 0.5 * (lo + hi), r = F.trim.solve(Tr, sx, mid); if (r.ok && r.end === 'level') hi = mid; else lo = mid; } const least = F.trim.solve(Tr, sx, hi);
    console.log(JSON.stringify(o).replace(/"/g, '').padEnd(40), '|', String(St.nS).padStart(3), 'sticks', String(St.nQ).padStart(3), 'squares', (St.mass * 1000).toFixed(1).padStart(5), 'g, span', (2 * xs).toFixed(2), 'long', (y0 - y1).toFixed(2), 'margin', X.B.frameMargin.toFixed(2), '| holds its height from', (hi * 1000).toFixed(0).padStart(4), 'mN (', (100 * hi / pull0).toFixed(0), '% ), there', least.V.toFixed(2), 'm/s at', (least.a / D).toFixed(1), 'deg | on the game\'s pull:', on.end, on.V.toFixed(2), 'm/s, keel', (on.a / D).toFixed(1), 'path', (on.gam / D).toFixed(1), 'tail', (on.raw[2] / D).toFixed(1), '| glide:', gl.V.toFixed(2), 'm/s, sink', (-gl.V * Math.sin(gl.gam)).toFixed(2), '1 in', (-1 / Math.tan(gl.gam)).toFixed(1));
  } catch (e) { console.log(JSON.stringify(o), 'FAILED', String(e.message).slice(0, 120)); }
}
