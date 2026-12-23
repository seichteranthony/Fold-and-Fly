// The pool of bands against the plane's size (build 203; spec 9.1 and 9.2). For each count of engines, with its cabin: the plane's level flight (proc/air.js's cruise, build 205), what each engine must pull (proc/motor.js's needOf),
// and how long the plane flies level from a full pool of so many bands with every engine at work and nobody winding. Then the least pool that flies for GOAL seconds (15 when none is given: about the start plane's
// own on its 4 bands), and the bands of continuous flight, as the game's plant has them (carry: the hamster winds one engine while the others hold the plane).
// Usage: node tools/pool_study.js ['4,8,20,57,115,194,296' the pools] [15 the goal in s]
require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/trim.js']);
const F = globalThis.FBF, B = F.grow.plane('matchstick plane'), St = F.frame.make(B), Air = F.air.make(B, St), gt = F.trim.glide(F.trim.make(St, Air), F.world.numbers(St).Wd).trim, ma = F.motor.margs(B, St, Air, gt);
const lf = ma.at, need = ma.needs;
const level = (bands, e) => { const n = e + 1, M = F.motor.make(Object.assign({}, F.motor.count(ma, n), { bands: bands / n })), T = lf[e].pull / n, out = {}, h = 1 / 60; let t = 0, turns = M.full; // s of level flight from a full pool
  while (t < 600) { F.motor.run(M, 1, false, turns, lf[e].V, out); if (out.T < T) break; F.motor.run(M, F.motor.leverFor(M, T, turns, lf[e].V), false, turns, lf[e].V, out); turns = Math.max(0, turns - out.nb * h); t += h; } return t; };
const pools = (process.argv[2] || '4,8,20,57,115,194,296').split(',').map(Number), goal = +(process.argv[3] || 15);
lf.forEach((q, e) => { const n = e + 1, M = F.motor.make(Object.assign({}, F.motor.count(ma, n), { bands: 60 })); let g = n; while (level(g, e) < goal && g < 5000) g++;
  console.log(n + (n > 1 ? ' engines and the cabin' : ' engine') + ': level on ' + (1000 * q.pull).toFixed(0) + ' mN at ' + q.V.toFixed(2) + ' m/s; an engine of up to ' + M.wants + ' strands, ' + (1000 * need[e]).toFixed(0) + ' mN at full power | level flight from a full pool: ' + pools.map((b) => b + ' bands ' + level(b, e).toFixed(0) + ' s').join(', ') + ' | ' + goal + ' s from ' + g + ' bands' + (n > 1 ? ' | without end from ' + F.motor.carry(ma, q, n) + ' bands' : '')); });
