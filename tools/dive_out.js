// Does each form of the plane come out of a dive by itself (build 211)? The rigid plane in its up and down motion alone, with its strips where its level flight has them and its steady pull, starts FACTOR times as fast as that flight and DOWN degrees below it. For each form: the
// lowest and the highest speed, how far it falls below its start, when its speed stays within 10% of the level flight's for good, or that it does not come back. The spec's rule since build 159: each size stands a speed two thirds over its trim.
// (Builds 209 and 210 were not run through it. Their forms of four and five engines dived on: tools/dive_out.js 1.3 15 shows it on their design.)
// EASY=1 (build 241): with easy mode's weight in the nose of the long planes with one and three engines.
// HOLD=1 (build 240): with the keeper's own hold on the nose in the loop (proc/keeper.js's nose and flaps), which reads the flight F.TIME.lag steps late. THRUST=2: the engines pull twice the level flight's pull (0: none).
// Usage: [HOLD=1] [THRUST=1] node tools/dive_out.js [the factor, 1.67] [degrees down, 0] [the forms, 0,1,2,3,4,5,6,7,8] [seconds, 12] [changes of the design as JSON]
'use strict';
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/spider.js', 'proc/trim.js']), D = F.D2R, g = F.PHYS.g, FA = +(process.argv[2] || 1.67), DN = +(process.argv[3] || 0) * D, list = (process.argv[4] || '0,1,2,3,4,5,6,7,8').split(',').map(Number), SECS = +(process.argv[5] || 12), HOLD = process.env.HOLD === '1', SHARE = +(process.env.THRUST || 1);
const base = F.grow.GROW.stages.find((s) => s.name === 'matchstick plane'), B = F.grow.plane(Object.assign({}, base, process.argv[6] ? JSON.parse(process.argv[6]) : {})), St = F.frame.make(B), Air = F.air.make(B, St), Tr = F.trim.make(St, Air), P = St.pos, pull0 = F.air.design(Air, St).pull, Z = [0, 0, 0];
for (const f of list) {
  St.nose.m = process.env.EASY ? F.PHYS.build.nose * F.grow.nose(f) : 0; const im = F.grown.image(St, F.grown.whole(St, f), f), sx = { on: im.built, c: im.c, M: im.M, mrk: im.mrk }, lv = F.trim.level(Tr, sx, pull0), r = lv.r, m = F.air.view(Air, St, sx.on, sx.mrk).model, pj = F.grown.props(St, sx.on, sx.mrk), c = im.c, h = 1 / 120;
  let I = 0; for (let i = 0; i < St.n; i++) if (im.built[i] && im.lab[i] === im.main) I += im.m[i] * ((P[i * 4 + 1] - c[1]) ** 2 + (P[i * 4 + 2] - c[2]) ** 2);
  for (let i = 0; i < 4; i++) Tr.ang[i] = r.raw[i]; Tr.ang[4] = r.split; F.trim.bend(Tr, Tr.ang);
  const rate = (x) => { // x: the speed, the path's angle, the pitch, the pitch rate, the height
    const a = x[2] - x[1], q = F.lattice.aero(m, [0, x[0] * Math.cos(a) + x[3] * c[2], -x[0] * Math.sin(a) - x[3] * c[1]], [x[3], 0, 0], Z, null, null, Tr.fio); let Fy = q.F[1], M = q.M[0] - (c[1] * q.F[2] - c[2] * q.F[1]); for (const j of pj) { Fy += pull; M -= (P[j * 4 + 2] - c[2]) * pull; }
    const L = q.F[2] * Math.cos(a) + Fy * Math.sin(a), T = Fy * Math.cos(a) - q.F[2] * Math.sin(a); return [T / im.M - g * Math.sin(x[1]), (L / im.M - g * Math.cos(x[1])) / x[0], x[3], M / I, x[0] * Math.sin(x[1])]; };
  let x = [r.V * FA, r.gam - DN, r.th - DN, 0, 0], lo = x[0], hi = x[0], low = 0, last = 0, lost = null; const say = [], pull = lv.pull * SHARE, KP = F.keeper, K = KP.make(), Q = []; K[27] = 1; for (let i = 0; i < 4; i++) { K[20 + i] = r.d[i]; K[11 + i] = r.d[i]; } KP.takes(K, F.trim.numbers(r)); K[KP.TL] = lv.pull * pj.length; K[KP.TH] = pull * pj.length; K[KP.WG] = im.M * g;
  for (let k = 1; k <= SECS / h; k++) {
    if (HOLD) { Q.push(x); if (Q.length > F.TIME.lag) { const [V, ga, th] = Q.shift(), a = th - ga; K[34] = V * Math.cos(a); KP.nose(K, V * Math.cos(a), -V * Math.sin(a), V * Math.sin(ga), V * Math.cos(ga), Math.cos(th)); } KP.flaps(K, null, true); Tr.ang[2] = K[13]; F.trim.bend(Tr, Tr.ang); }
    const a = rate(x), b = rate(x.map((v, i) => v + h / 2 * a[i])); x = x.map((v, i) => v + h * b[i]); lo = Math.min(lo, x[0]); hi = Math.max(hi, x[0]); low = Math.min(low, x[4]); if (Math.abs(x[0] / r.V - 1) > 0.1) last = k * h;
    if (k % 120 === 0) say.push(x[0].toFixed(1)); if (x[0] > 4 * r.V || Math.abs(x[1]) > 1.5 || !(x[0] > 0.3)) { lost = k * h; break; }
  }
  console.log('form ' + f + ': level at ' + r.V.toFixed(2) + ' m/s, starts at ' + (r.V * FA).toFixed(2) + (DN ? ', ' + (DN / D).toFixed(0) + ' degrees down' : '') + ' | ' + (lost ? 'DOES NOT COME BACK: ' + x[0].toFixed(1) + ' m/s on a path of ' + (x[1] / D).toFixed(0) + ' degrees after ' + lost.toFixed(1) + ' s' : 'between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + ' m/s, ' + (-low).toFixed(2) + ' m below its start at the most, within 10% of its speed from ' + last.toFixed(1) + ' s on') + ' | each second: ' + say.join(' '));
}
