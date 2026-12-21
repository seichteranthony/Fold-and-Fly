process.chdir(__dirname + '/..');
global.FBF = require(__dirname + '/../engine.js');
const F = require(__dirname + '/../flight.js'), dt = 1 / F.PHYS.rate, D2R = Math.PI / 180;
const ref = F.findTrim(F.planeFromBuild(F.sampleBuild()));
const area = (B) => { let a = 0; for (const k of B.skins) { const q = F.skinCorners(B, k); if (!q) continue; const c = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = (u, v) => u.map((x, i) => x - v[i]); const n1 = c(s(q[1], q[0]), s(q[2], q[0])), n2 = c(s(q[2], q[0]), s(q[3], q[0])); a += 0.5 * (Math.hypot(...n1) + Math.hypot(...n2)); } return a; };
const vert = (B) => { let n = 0; for (const k of B.skins) { const q = F.skinCorners(B, k); if (!q) continue; const s = (u, v) => u.map((x, i) => x - v[i]), u = s(q[1], q[0]), v = s(q[3], q[0]), nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...nn) || 1; if (Math.abs(nn[2] / L) < 0.5) n++; } return n; };
for (const name of ['sampleTruss', 'sampleTwin', 'sampleTrussTriple', 'sampleTrussQuad', 'sampleQuint', 'sampleB52']) {
  const B = F[name](), P = F.planeFromBuild(B), T = F.findTrim(P), c = F.makeCourse(ref, 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false });
  const s = F.createSim(P, T, c, { turns: 0.9 * F.PHYS.motor.snapFrom * F.motorMaxTurns(P), tmax: 30, spider: false, hamster: true }); for (const k in s.tabs) s.tabs[k].persist = s.tabs[k].target;
  F.launchFromEdge(s, T.V); s.state.p[2] += 60; for (const mo of s.motors) { mo.off = false; mo.brake = 0; mo.cmd = 0; }
  const z0 = s.state.p[2]; let worstBank = 0, tAt = -1; for (let i = 0; i < 6 * F.PHYS.rate && !s.done; i++) { F.step(s, dt); const R = F.qToM(s.state.q), bank = Math.asin(F.mv(R, [1, 0, 0])[2]) / D2R; worstBank = Math.max(worstBank, Math.abs(bank)); if (tAt < 0 && Math.abs(bank) > 30) tAt = s.state.t; }
  const R = F.qToM(s.state.q), bank = Math.asin(F.mv(R, [1, 0, 0])[2]) / D2R, pitch = Math.asin(F.mv(R, [0, 1, 0])[2]) / D2R;
  console.log(name + ': ' + B.sticks.length + ' sticks, ' + B.skins.length + ' panels (' + vert(B) + ' upright), ' + (area(B) * 1e4).toFixed(0) + ' cm2, mass ' + (P.m * 1000).toFixed(1) + ' g, span ' + (P.span * 1000).toFixed(0) + ' mm | trim ' + (T.ok ? 'V ' + T.V.toFixed(2) + ' m/s, L/D ' + T.ld.toFixed(1) + ', margin ' + (T.sm * 100).toFixed(0) + '%' + (T.stable ? '' : ' UNSTABLE') : 'NONE') + ' | 6 s power, no hands: bank ' + bank.toFixed(0) + ' (worst ' + worstBank.toFixed(0) + (tAt >= 0 ? ', past 30 at ' + tAt.toFixed(1) + ' s' : '') + '), pitch ' + pitch.toFixed(0) + ', speed ' + Math.hypot(...s.state.v).toFixed(1) + ', height ' + (s.state.p[2] - z0).toFixed(1) + ' m' + (s.done ? ' DONE ' + s.done.kind : ''));
}
