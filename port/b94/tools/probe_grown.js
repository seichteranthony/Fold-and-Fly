/* The grown planes' full checks (build 81): node tools/probe_grown.js [stage name], from src/. For each stage: its size and trim, its
   worst cut at 1 g; hands off (no spider, assists off, still air) the bank 20 s after a 10 deg bank in the glide and at half, 80% and
   full levers; with one outer prop idle and the trim on, the share of the rudder linkage's reach it uses and the turn; and 60 s in the
   river with the spider, hamster, manager and trim, through the bends. About 3 minutes for all five. */
process.chdir(__dirname + '/..');
global.FBF = require('../engine.js');
const F = require('../flight.js'), dt = 1 / F.PHYS.rate, D2R = Math.PI / 180, dartTrim = F.findTrim(F.planeFromList(FBF.buildDart()));
function upset(P, T, lever) { // settle 5 s at the lever, roll 10 deg about the long axis (the air over the plane unchanged), fly 20 s
  const s = F.createSim(P, T, null, { turns: F.PHYS.motor.snapFrom * F.motorMaxTurns(P), spider: false, assist: false });
  for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
  F.launch(s, F.notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 2000;
  for (const mo of s.motors) { if (lever === 'off') { mo.off = true; mo.brake = 1; } else { mo.off = false; mo.cmd = 1 - lever; mo.brake = 1 - lever; } }
  for (let i = 0; i < 5 * F.PHYS.rate; i++) F.step(s, dt);
  const R0 = F.qToM(s.state.q), vb = [0, 1, 2].map((k) => R0[k] * s.state.v[0] + R0[3 + k] * s.state.v[1] + R0[6 + k] * s.state.v[2]), h = 5 * D2R;
  s.state.q = F.qmul(s.state.q, [Math.cos(h), 0, Math.sin(h), 0]); s.state.v = F.mv(F.qToM(s.state.q), vb);
  let h10 = null; for (let i = 0; i < 20 * F.PHYS.rate; i++) { F.step(s, dt); if (i === 10 * F.PHYS.rate) h10 = F.flightData(s).heading; }
  const d = F.flightData(s); return { bank: d.bank / D2R, turn: Math.atan2(Math.sin(d.heading - h10), Math.cos(d.heading - h10)) / D2R, climb: -d.sink };
}
for (const st of F.GROW.stages) {
  if (process.argv[2] && st.name !== process.argv[2]) continue;
  const B = F.growPlane(st), P = F.planeFromBuild(Object.assign({}, B, { bands: 600 })), T = F.findTrim(P);
  if (!T.ok) { console.log(st.name + ': no trim'); continue; }
  const F0 = F.aero(P.model, [0, T.V * Math.cos(T.alpha), -T.V * Math.sin(T.alpha)], [0, 0, 0], [0, 0, 0], {}).F, wc = F.worstCut(P, F0);
  console.log(st.name + ': ' + B.sticks.length + ' sticks, ' + (P.m * 1000).toFixed(0) + ' g, span ' + (P.span * 1000).toFixed(0) + ' mm, wing ' + (P.wingArea * 1e4).toFixed(0) + ' cm2, props ' + P.props.length + ' of ' + (P.motor.D * 1000).toFixed(0) + ' mm | trim ' + T.V.toFixed(2) + ' m/s, glide ' + T.ld.toFixed(2) + ', margin ' + (T.sm * 100).toFixed(0) + '%' + (T.stable ? '' : ' UNSTABLE') + ' | worst cut ' + (wc.r * 100).toFixed(0) + '% at 1 g');
  console.log('   bank 20 s after a 10 deg bank: ' + ['off', 0.5, 0.8, 1.0].map((lv) => { const u = upset(P, T, lv); return (lv === 'off' ? 'glide' : lv * 100 + '%') + ' ' + u.bank.toFixed(1) + ' deg (turn ' + Math.abs(u.turn).toFixed(0) + ' deg in 10 s, climb ' + u.climb.toFixed(2) + ' m/s)'; }).join(' | '));
  if (P.props.length > 1) {
    const s = F.createSim(P, T, null, { turns: F.PHYS.motor.snapFrom * F.motorMaxTurns(P), spider: false, maxTrim: true, assist: true }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
    F.launch(s, F.notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 2000; for (const mo of s.motors) { mo.off = false; mo.cmd = 0.5; mo.brake = 0.5; }
    for (let i = 0; i < 4 * F.PHYS.rate; i++) F.step(s, dt);
    const out = P.props.reduce((b, pp, i) => (Math.abs(pp.at[0]) > Math.abs(P.props[b].at[0]) ? i : b), 0); s.motors[out].managed = true;
    const h0 = F.flightData(s).heading; let worst = 0; for (let i = 0; i < 15 * F.PHYS.rate; i++) { F.step(s, dt); if (i > F.PHYS.rate) worst = Math.max(worst, Math.abs(s.rudWant || 0) / 0.35); }
    console.log('   one outer prop idle, half levers, trim on: ' + (worst * 100).toFixed(0) + '% of the rudder, ' + Math.abs((F.flightData(s).heading - h0) / D2R).toFixed(0) + ' deg of turn in 15 s');
  }
  const c = F.makeCourse(dartTrim, 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false });
  const s = F.createSim(P, T, c, { turns: F.PHYS.motor.snapFrom * F.motorMaxTurns(P), hamster: true, maxTrim: true, manager: true, assist: true, tmax: 60 }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
  F.launchFromEdge(s, T.V); for (const mo of s.motors) { mo.off = false; mo.cmd = 0.55; mo.brake = 0.55; }
  let far = 0; while (!s.done) { F.step(s, dt); far = Math.max(far, Math.abs(s.state.p[0] - c.center(s.state.p[1]))); }
  console.log('   river 60 s, levers 45%: ' + far.toFixed(1) + ' m from the middle at most, ' + s.state.p[1].toFixed(0) + ' m on, ' + s.events.filter((e) => /broke|sheared|folded/.test(e.what)).length + ' breaks; ' + s.done.text);
}
