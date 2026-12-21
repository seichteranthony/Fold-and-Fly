process.chdir(__dirname + '/..');
global.FBF = require(__dirname + '/../engine.js');
const F = require(__dirname + '/../flight.js');
const out = [];
for (const back of [6, 8, 10]) for (const tailHalf of [2, 3]) for (const tailDeep of [1, 2]) for (const tailUp of [2, 4, 6]) for (const nac of [3, 5]) for (const half of [6, 8]) {
  const o = { back, tailHalf, tailDeep, tailUp, nac, half, flat: 0 };
  let B, P, T; try { B = F.fleetPlane(1, o); P = F.planeFromBuild(B); if (P.err) continue; T = F.findTrim(P); } catch (e) { continue; }
  if (!T.ok || !T.stable) continue;
  out.push({ o, sticks: B.sticks.length, m: P.m * 1000, V: T.V, ld: T.ld, sm: T.sm });
}
console.log(out.length + ' trimmed and stable of ' + (3 * 2 * 2 * 3 * 2 * 2));
const good = out.filter((r) => r.sm > 0.08 && r.sm < 0.25).sort((a, b) => b.ld - a.ld);
console.log('margin 8-25%: ' + good.length);
for (const r of good.slice(0, 8)) console.log(JSON.stringify(r.o) + ' -> ' + r.sticks + ' sticks, ' + r.m.toFixed(1) + ' g, V ' + r.V.toFixed(2) + ', L/D ' + r.ld.toFixed(2) + ', margin ' + (r.sm * 100).toFixed(0) + '%');
const any = out.sort((a, b) => b.ld - a.ld).slice(0, 4); console.log('best L/D at any margin:'); for (const r of any) console.log(JSON.stringify(r.o) + ' -> L/D ' + r.ld.toFixed(2) + ', margin ' + (r.sm * 100).toFixed(0) + '%, ' + r.sticks + ' sticks');
