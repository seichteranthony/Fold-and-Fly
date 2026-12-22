// The pool of bands (build 203), in node with no page, in a few seconds: how long a full pool holds the matchstick plane level, by its engines and by the pool's bands. The plane's mass at each
// count of engines is its built parts' at the end of each hull's zone (proc/grown.js's rings: 2 for the first hull's own wing, then 7 a hull). Each engine holds its share of the pool, and pulls
// its share of the drag at the glide ratio LD and the speed V. Usage: node tools/pool_study.js [bands,bands,...] [seconds]: the times, and the fewest bands whose full pool holds each size level
// for that many seconds (15 when none is given: about the start plane's own on its 4 bands, 26 before build 204's stronger bands). Build 204: and the bands of continuous flight, as the game's plant has them (proc/motor.js's carry)
const path = require('path'), fs = require('fs'), root = path.join(__dirname, '..');
const list = fs.readFileSync(path.join(root, 'test/unit.js'), 'utf8').match(/\[([^\]]*'proc\/pickups\.js'[^\]]*)\]/)[1].split(',').map((s) => s.trim().replace(/'/g, '')).filter(Boolean);
for (const f of list) require(path.join(root, f));
const F = globalThis.FBF, St = F.frame.make(F.grow.plane('matchstick plane')), g = F.PHYS.g, V = 3.4, LD = 4.6, N = F.grown.props(St, null).length, st0 = F.grown.start(St), rk = F.grown.ranks(St, st0);
const mass = (r) => { const b = Array.from(st0); for (let k = 0; k < St.nS; k++) if (rk.ring[k] <= r) { b[St.lnk[k * 4]] = 1; b[St.lnk[k * 4 + 1]] = 1; } return F.grown.image(St, b).M; }; // the plane whose joints come by ring r (kg)
const sizes = [0, 9, 16, 23, 30].map((r, i) => ({ n: i + 1, r: r, m: mass(r) }));
const whole = { winds: 0, blades: 2, m: St.mass, V: 3.5, ld: 4.4, props: N };
const level = (bands, z) => { const M = F.motor.make(Object.assign({ bands: bands / z.n }, whole)), need = z.m * g / LD / z.n, out = {}, h = 1 / 60; let t = 0, turns = M.full; F.motor.run(M, 1, false, turns, V, out); if (out.T < need) return 0;
  while (turns > 0 && t < 5000) { F.motor.run(M, F.motor.leverFor(M, need, turns, V), false, turns, V, out); if (out.T < 0.98 * need) break; turns = Math.max(0, turns - out.nb * h); t += h; } return t; };
const counts = (process.argv[2] || '4,8,20,57,115,194,296').split(',').map(Number), goal = +(process.argv[3] || 15);
console.log('the sizes: ' + sizes.map((z) => z.n + (z.n === 1 ? ' engine ' : ' engines ') + (1000 * z.m).toFixed(0) + ' g (ring ' + z.r + ')').join(', '));
for (const b of counts) console.log(b + ' bands, a full pool holds it level: ' + sizes.map((z) => z.n + ': ' + level(b, z).toFixed(1) + ' s').join(', '));
console.log('the fewest bands for ' + goal + ' s: ' + sizes.map((z) => { let b = z.n; while (b < 4000 && level(b, z) < goal) b++; return z.n + ': ' + b; }).join(', '));
{ const B = F.grow.plane('matchstick plane'), gt = F.air.trim(F.air.make(B, St).L, St.mass * g), ma = { bands: B.bands, winds: 0, blades: B.blades, m: St.mass, V: gt.V, ld: -1 / Math.tan(gt.gam), props: N }; // build 204: the plant's own numbers
  console.log('the bands of continuous flight, the hamster on one engine: ' + Array.from({ length: rk.sets - 1 }, (_, i) => i + 1).map((e) => { const b = Uint8Array.from(st0, (v, i) => (v || rk.setOf[rk.joint[i]] <= e ? 1 : 0)), n = Math.min(e + 1, N); return (e === rk.sets - 1 && rk.crew ? 'with the cabin' : n + ' engines') + ': ' + F.motor.carry(ma, F.grown.image(St, b).M, n); }).join(', ')); }
