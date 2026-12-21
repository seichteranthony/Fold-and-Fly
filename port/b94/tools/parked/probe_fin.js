process.chdir(__dirname + '/..');
global.FBF = require(__dirname + '/../engine.js');
const F = require(__dirname + '/../flight.js'), dt = 1 / F.PHYS.rate;
// the twin's fins, one to three cells tall: how much of the rudder linkage one prop at full asks while its mirror idles, and how far the plane turns
const ref = F.findTrim(F.planeFromBuild(F.sampleBuild()));
for (const fr of [1, 2, 3]) {
  const B = F.sampleTwin({ finRows: fr }), P = F.planeFromBuild(B), T = F.findTrim(P);
  if (!T.ok) { console.log('fin ' + fr + ' cells tall: no trim'); continue; }
  const c = F.makeCourse(ref, 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false });
  const s = F.createSim(P, T, c, { turns: 0.9 * F.PHYS.motor.snapFrom * F.motorMaxTurns(P), tmax: 30, spider: false }); for (const k in s.tabs) s.tabs[k].persist = s.tabs[k].target;
  F.launchFromEdge(s, T.V); s.state.p[2] += 60; for (const mo of s.motors) { mo.off = false; mo.brake = 0; mo.cmd = 0; } s.motors[0].cmd = 1; s.motors[0].brake = 1; // the left prop at idle, being wound
  let worst = 0, h0 = null; for (let i = 0; i < 4 * F.PHYS.rate && !s.done; i++) { F.step(s, dt); if (i === F.PHYS.rate) h0 = Math.atan2(s.state.v[0], s.state.v[1]); if (i > F.PHYS.rate) worst = Math.max(worst, Math.abs(s.rudWant || 0) / 0.35); }
  console.log('fin ' + fr + ' cells tall: ' + B.sticks.length + ' sticks, ' + (P.m * 1000).toFixed(1) + ' g; trim L/D ' + T.ld.toFixed(2) + ', margin ' + (T.sm * 100).toFixed(0) + '% | one prop idle, the other full: asks ' + (worst * 100).toFixed(0) + '% of the rudder, turns ' + ((Math.atan2(s.state.v[0], s.state.v[1]) - h0) * 57.3).toFixed(0) + ' deg in 3 s');
}
