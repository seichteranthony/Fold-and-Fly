/* The flight tests that need a matchstick plane, parked at build 80 when every sample plane was deleted (Tony: start the
   planes again). They are the old suite's specs for the motors, props, hamster, manager, trims, autopilot, spider, frame,
   breaks, gear, birds and the river. Bring each back onto the new planes; they ran inside runTests() in flight.js. */
    // 11c. the sample matchstick glider: complete, stable, and it trims for a glide
    {
      const rb = buildReadout(sampleBuild());
      push('The sample matchstick glider is complete, stable, and trims', rb.valid && rb.sm > 0.05 && rb.glide > 2.5 && rb.sticks === 25,
        rb.sticks + ' matchsticks, ' + (rb.m * 1000).toFixed(2) + ' g, wing ' + (rb.wing * 1e4).toFixed(0) + ' cm², span ' + (rb.span * 1000).toFixed(0) + ' mm, center of gravity ' + (rb.cg[1] * 1000).toFixed(1) + ' mm, margin ' + (rb.sm * 100).toFixed(1) + '%, trim ' + (rb.alpha !== null ? (rb.alpha / D2R).toFixed(1) + ' deg' : 'none') + ', glide ' + (rb.glide ? rb.glide.toFixed(2) : '-') + ' at ' + (rb.V ? rb.V.toFixed(1) : '-') + ' m/s' + (rb.valid ? '' : '. Needs ' + rb.reasons.join(', ')));
    }
    // 11d. the matchstick plane: a stable glide trim with paper tabs, and the rubber motor flies it off the canyon
    {
      const MP = planeFromBuild(sampleBuild()), mt = findTrim(MP);
      push('The sample matchstick plane trims for a stable glide with its paper tabs', mt.ok && mt.stable,
        mt.ok ? 'glide ' + mt.ld.toFixed(2) + ' at ' + mt.V.toFixed(2) + ' m/s, margin ' + (mt.sm * 100).toFixed(1) + '%, tabs ' + mt.tabTarget.trimL.toFixed(1) + '/' + mt.tabTarget.trimR.toFixed(1) + ' deg' : 'no trim');
      if (mt.ok) {
        // a test pilot keeps the wings level with opposite tab bends (the band's torque rolls the plane left)
        const fly = (turns) => { const c = makeCourse(tr, 1, { kind: 'river', trees: false, pickups: false, thermals: false, bends: false }), sm = createSim(MP, mt, c, { turns: turns, tmax: 30 });
          for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
          launchFromEdge(sm, mt.V); if (sm.motors) for (const mo of sm.motors) mo.brake = 0; let tRun = 0, maxDiff = 0, eAt = null;
          while (!sm.done) {
            if (eAt === null && sm.state.t >= 8) eAt = sm.state.p[2] + dot(sm.state.v, sm.state.v) / (2 * PHYS.g); // energy height at 8 s
            const d = flightData(sm), diff = clamp(-(0.4 * d.bank / D2R + 0.05 * sm.state.w[1] / D2R), -15, 15);
            maxDiff = Math.max(maxDiff, Math.abs(diff));
            holdTab(sm.tabs.trimL, sm.tabs.trimL.persist - diff); holdTab(sm.tabs.trimR, sm.tabs.trimR.persist + diff);
            step(sm, dt);
            if (sm.motors && sm.motors[0].turns > 0) tRun = sm.state.t;
          }
          return { sm: sm, tRun: tRun, maxDiff: maxDiff, y: sm.state.p[1], e8: eAt }; };
        const nmax = motorMaxTurns(MP), gl = fly(0), pw = fly(0.8 * nmax), stored = motorEnergy(MP, 0.8 * nmax), spent = pw.sm.motors[0].spent;
        push('The rubber motor flies the matchstick plane off the canyon edge', pw.tRun > 1 && pw.e8 !== null && gl.e8 !== null && pw.e8 > gl.e8 + 1 && Math.abs(spent / stored - 1) < 0.05,
          'wound to ' + Math.round(0.8 * nmax) + ' of ' + nmax + ' turns: the band ran ' + pw.tRun.toFixed(1) + ' s and used ' + (spent * 1000).toFixed(0) + ' of ' + (stored * 1000).toFixed(0) + ' mJ; the prop turned ' + (pw.sm.motors[0].work / spent * 100).toFixed(0) + '% of it into thrust work. The wings-level pilot needed up to ' + pw.maxDiff.toFixed(1) + ' deg of opposite tab bend (' + gl.maxDiff.toFixed(1) + ' deg gliding). At 8 s the powered plane holds ' + (pw.e8 - gl.e8).toFixed(1) + ' m more energy height than the glider. ' + pw.sm.done.text);
      }
    }
    // 11e. damage: a hard hit breaks a stick, a touch does not; a lost wingtip still flies; a tree hit breaks sticks and the flight goes on
    {
      const SB = sampleBuild(), MP = planeFromBuild(SB), mt = findTrim(MP);
      const drop = (vz, nose) => { const c = makeCourse(tr, 1, { kind: 'river', trees: false, pickups: false, thermals: false, bends: false }), sm = createSim(MP, mt, c, { tmax: 2 });
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launchFromEdge(sm, 0); if (vz > 2) sm.state.q = [Math.cos(-0.5236), Math.sin(-0.5236), 0, 0]; // a hard hit comes nose first, a soft one flat
        const Rq = qToM(sm.state.q), lowZ = MP.pts.reduce((m, r) => Math.min(m, mv(Rq, r)[2]), 0); sm.state.p = [0, -12, c.h(0, -12) - lowZ + 0.01]; sm.state.v = vz > 2 ? [0, vz * 0.5, -vz * 0.866] : [0, 0, -vz]; if (nose) { const a = -Math.PI / 8; sm.state.q = qmul(sm.state.q, [Math.cos(a), Math.sin(a), 0, 0]); } // nose first: 45 degrees down
        while (!sm.done) step(sm, dt); return sm; };
      const soft = drop(0.7), hard = drop(8, true); // grass gives under a flat drop; a crash on the nose still breaks sticks
      const nb = (sm) => sm.breaks.filter((b) => b.what === 'sticks').reduce((a, b) => a + b.sticks.length, 0);
      push('A hard hit breaks matchsticks; a soft touch does not', nb(soft) === 0 && nb(hard) > 0,
        'a 48 mm stick holds ' + stickBreakForce(0.048).toFixed(2) + ' N at its end. Dropped flat at 0.7 m/s: ' + nb(soft) + ' broke. At 8 m/s: ' + nb(hard) + ' broke' + (hard.events.find((e) => /broke/.test(e.what)) ? ' (' + hard.events.find((e) => /broke/.test(e.what)).what + ')' : ''));
      const tipless = Object.assign({}, SB, { sticks: SB.sticks.filter((s) => s.id !== 'r2') }), TP = planeFromBuild(tipless), tt = findTrim(TP);
      push('With its right wingtip panel gone, the sample still trims to fly', tt.ok && tt.stable,
        tt.ok ? 'mass ' + (TP.m * 1000).toFixed(2) + ' g, wing ' + (TP.wingArea * 1e4).toFixed(0) + ' cm² (from ' + (MP.wingArea * 1e4).toFixed(0) + '), glide ' + tt.ld.toFixed(2) + ', tabs ' + tt.tabTarget.trimL.toFixed(1) + '/' + tt.tabTarget.trimR.toFixed(1) + ' deg, sideslip ' + (tt.beta / D2R).toFixed(1) + ', bank ' + (tt.phi / D2R).toFixed(1) + ' deg' : 'no trim');
      const tc = makeCourse(tr, 1, { kind: 'river', trees: [{ x: 1.07, y: 9, H: 80, r: 1, segs: [{ a: [1.07, 9, -80], b: [1.07, 9, 30], r: 1, trunk: true }], blobs: [] }], pickups: false, thermals: false, bends: false });
      const ts = createSim(MP, mt, tc, { tmax: 10, spider: false }); // no mending here: this test counts what breaks
      for (const id in ts.tabs) ts.tabs[id].persist = ts.tabs[id].target;
      launchFromEdge(ts, 1.3 * mt.V); ts.wind = null; // still air: this test is about the hit, not the wind
      while (!ts.done) step(ts, dt);
      const lostSticks = nb(ts), m0 = MP.m, m1 = ts.P.m;
      push('A tree hit breaks matchsticks and the flight goes on', ts.breaks.length > 0 && ts.done.kind !== 'error' && m1 < m0,
        ts.breaks.length + ' breaks, ' + lostSticks + ' sticks lost, mass ' + (m0 * 1000).toFixed(2) + ' to ' + (m1 * 1000).toFixed(2) + ' g. Then ' + ts.done.text + ' at ' + ts.done.t.toFixed(1) + ' s');
    }
    // 11f. motor parts: more blades load the prop, extra winding stores more turns
    {
      const SB = sampleBuild(), two = planeFromBuild(Object.assign({}, SB, { blades: 2 })), four = planeFromBuild(Object.assign({}, SB, { blades: 4 })), wound = planeFromBuild(Object.assign({}, SB, { winds: 2 }));
      const Q = motorTorque(two, 300), n2 = propSpeed(Q, 0, two.motor.D), n4 = propSpeed(Q * 2 / 4, 0, four.motor.D), pr = PHYS.motor.prop, D4 = Math.pow(two.motor.D, 4);
      const T2 = pr.CT0 * PHYS.air.rho * n2 * n2 * D4, T4 = pr.CT0 * PHYS.air.rho * n4 * n4 * D4 * 2;
      push('Extra blades load the prop, so the band lasts longer; extra winding stores more turns', n4 < n2 && Math.abs(T4 / T2 - 1) < 0.05 && motorMaxTurns(wound) > motorMaxTurns(two) && motorEnergy(wound, motorMaxTurns(wound)) > motorEnergy(two, motorMaxTurns(two)),
        'at 300 turns, standing still: 2 blades ' + (n2 * 60).toFixed(0) + ' rpm and ' + (T2 * 1000).toFixed(1) + ' mN, 4 blades ' + (n4 * 60).toFixed(0) + ' rpm and ' + (T4 * 1000).toFixed(1) + ' mN. Two windings: ' + motorMaxTurns(wound) + ' turns and ' + (motorEnergy(wound, motorMaxTurns(wound)) * 1000).toFixed(0) + ' mJ, against ' + motorMaxTurns(two) + ' and ' + (motorEnergy(two, motorMaxTurns(two)) * 1000).toFixed(0) + ' mJ');
    }
    // 11g. the torque trim: in still air, under power, the band's tension bends the tabs apart and keeps the wings level
    {
      const MP = planeFromBuild(sampleBuild()), mt = findTrim(MP);
      const c = makeCourse(tr, 1, { kind: 'river', trees: false, pickups: false, thermals: false, bends: false }), sm = createSim(MP, mt, c, { turns: 320, tmax: 3 });
      for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
      launchFromEdge(sm, mt.V); if (sm.motors) for (const mo of sm.motors) mo.brake = 0; sm.wind = null; let worst = 0;
      while (!sm.done) { step(sm, dt); worst = Math.max(worst, Math.abs(flightData(sm).bank)); }
      push('Counter-rotating props put no twist into the frame, so the matchstick plane stays level under power', worst < 10 * D2R, 'still air, 320 turns, first 3 s: worst bank ' + (worst / D2R).toFixed(1) + ' deg');
    }
    // 11h. pickups in the holes among the branches; more bands, fewer turns
    {
      const ch = makeCourse(tr, 9), picks = ch.picksIn(0, 2000), inHole = picks.filter((q) => q.hole !== undefined);
      const need = planeFromBuild(Object.assign({}, sampleBuild(), { bands: 64 })).motor.strands, one = planeFromBuild(Object.assign({}, sampleBuild(), { bands: need })), two = planeFromBuild(Object.assign({}, sampleBuild(), { bands: 2 * need })); // with the strands it needs side by side, more bands add length (the cap rose at build 74)
      push('Pickups wait in the holes among the branches; more bands add turns at one band\'s torque', inHole.length > 0.5 * picks.length && inHole.every((q) => q.hole >= 0.6) && motorMaxTurns(two) === 2 * motorMaxTurns(one) && Math.abs(motorTorque(two, motorMaxTurns(two) / 2) - motorTorque(one, motorMaxTurns(one) / 2)) < 1e-12 && motorEnergy(two, motorMaxTurns(two)) > motorEnergy(one, motorMaxTurns(one)),
        inHole.length + ' of ' + picks.length + ' pickups in 2 km sit among branches, each at least ' + (Math.min(...inHole.map((q) => q.hole)) * 100).toFixed(0) + ' cm from wood (median ' + (inHole.map((q) => q.hole).sort((a, b) => a - b)[inHole.length >> 1] * 100).toFixed(0) + ' cm). ' + need + ' bands (the strands it needs): ' + motorMaxTurns(one) + ' turns, ' + (motorEnergy(one, motorMaxTurns(one)) * 1000).toFixed(0) + ' mJ; ' + 2 * need + ' bands: ' + motorMaxTurns(two) + ' turns, ' + (motorEnergy(two, motorMaxTurns(two)) * 1000).toFixed(0) + ' mJ');
    }
    { // 11k. the landing gear rides the ground (Tony, build 68): a twin glides onto a flat strip, touches down on its wheels, settles onto its tail pin and rolls out; no other point sinks into the ground
      const P = planeFromBuild(sampleTwin()), T = findTrim(P), c = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false });
      const s = createSim(P, T, c, { turns: 0, tmax: 30, spider: false }); launchFromEdge(s, T.V); if (s.motors) for (const mo of s.motors) mo.off = true;
      s.state.p = [0, -25, c.h(0, -25) + 0.6]; s.state.v = [0, T.V, -0.3]; s.state.q = [1, 0, 0, 0]; s.state.w = [0, 0, 0]; // low over the launch strip, at its glide speed
      const gz = (r) => { const R = qToM(s.state.q), w = add(s.state.p, mv(R, r)); return w[2] - c.h(w[0], w[1]); };
      let sink = 0, touchT = -1; while (!s.done && s.state.t < 10) { step(s, dt); for (let k = 0; k < P.pts.length; k++) if (!P.wheels.has(k)) sink = Math.max(sink, -gz(P.pts[k])); if (touchT < 0 && P.gear.some((g) => gz(g.r) < 0)) touchT = s.state.t; }
      const R = qToM(s.state.q), pitch = Math.asin(mv(R, [0, 1, 0])[2]) / D2R, roll = Math.asin(mv(R, [1, 0, 0])[2]) / D2R, onGear = P.gear.every((g) => gz(g.r) < 0.002);
      push('The landing gear rides the ground: the plane touches down on its wheels, sits on its wheels and tail pin, and rolls out; nothing else sinks in', touchT >= 0 && onGear && sink < 0.002 && Math.abs(roll) < 5 && pitch > 3 && s.done && s.done.kind === 'stopped',
        'touched down at ' + touchT.toFixed(2) + ' s; stopped at ' + s.state.t.toFixed(1) + ' s, ' + (s.state.p[1] + 25).toFixed(1) + ' m on, sitting ' + pitch.toFixed(1) + ' deg nose up and ' + roll.toFixed(1) + ' deg rolled on ' + P.gear.map((g) => g.kind + ' ' + (gz(g.r) * 1000).toFixed(0) + ' mm').join(', ') + '; deepest other point ' + (sink * 1000).toFixed(1) + ' mm below the ground');
    }
    { // 11j. max trim and the manager (Tony, build 66)
      const mk = () => { const P = planeFromBuild(Object.assign(sampleTwin(), { bands: 10 })), T = findTrim(P), c = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false }); return [P, T, c]; };
      const lopsided = (maxTrim) => { // a quad whose outer left band has run low
        const P = planeFromBuild(sampleTrussQuad()), T = findTrim(P), c = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: P.span, trees: false, pickups: false, thermals: false });
        const s = createSim(P, T, c, { turns: 0.9 * PHYS.motor.snapFrom * motorMaxTurns(P), tmax: 30, spider: false, maxTrim: maxTrim }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
        launchFromEdge(s, T.V); s.state.p[2] += 40; for (const mo of s.motors) { mo.off = false; mo.brake = 0; mo.cmd = 0; } s.motors[0].turns *= 0.3;
        let worst = 0, h0 = null; for (let i = 0; i < 4 * PHYS.rate && !s.done; i++) { step(s, dt);  if (i === PHYS.rate) h0 = Math.atan2(s.state.v[0], s.state.v[1]); if (i > PHYS.rate) worst = Math.max(worst, Math.abs(s.rudWant || 0) / 0.35); }
        return { worst: worst, turn: (Math.atan2(s.state.v[0], s.state.v[1]) - h0) / D2R, T: s.motors.map((mo) => mo.thrust), cap: s.motors.map((mo) => mo.nCap), nTop: P.motor.nMax };
      };
      const free = lopsided(false), held = lopsided(true);
      push('Max trim holds uneven pull within what the rudder can trim: the side that pulls more gives way, the weaker keeps its lever', free.worst > 1.05 && held.worst < 1.05 && held.cap[0] === Infinity && held.cap[3] < held.nTop,
        'a quad, its outer left band at 30%, full levers. Without it: the pull asks ' + (free.worst * 100).toFixed(0) + '% of the rudder\'s reach, the plane turns ' + free.turn.toFixed(0) + ' deg in 3 s, pulls ' + free.T.map((v) => v.toFixed(3)).join(' and ') + ' N. With it: ' + (held.worst * 100).toFixed(0) + '%, turns ' + held.turn.toFixed(0) + ' deg, pulls ' + held.T.map((v) => v.toFixed(3)).join(' and ') + ' N; the outer right prop capped at ' + (100 * held.cap[3] / held.nTop).toFixed(0) + '% of its full speed (the outer right prop)');
      const mg = (() => { // the manager idles a half-run prop for the hamster to wind, then gives it back
        const [P, T, c] = mk(), s = createSim(P, T, c, { turns: 0.9 * PHYS.motor.snapFrom * motorMaxTurns(P), tmax: 90, spider: false, hamster: true, manager: true }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
        launchFromEdge(s, T.V); s.state.p[2] += 200; for (const mo of s.motors) { mo.off = false; mo.brake = 0.5; mo.cmd = 0.5; } s.motors[0].turns *= 0.72; s.maxTrim = true; // just under half its charge; high, for the winding takes a minute
        let both = 0, idled = -1, back = -1; for (let i = 0; i < 80 * PHYS.rate && !s.done && back < 0; i++) { step(s, dt); if (s.motors.every((mo) => mo.managed)) both++; if (idled < 0 && s.motors[0].managed) idled = s.state.t; if (idled >= 0 && back < 0 && !s.motors[0].managed) back = s.state.t; }
        return { idled: idled, back: back, both: both, ev: s.events.filter((e) => /manager/.test(e.what)).map((e) => e.t.toFixed(1) + ' s ' + e.what) };
      })();
      push('The manager keeps the hamster winding: one prop at a time goes idle when it runs low, and comes back full', mg.idled >= 0 && mg.idled < 0.1 && mg.back > mg.idled && mg.both === 0,
        mg.ev.join('; ') + (mg.back < 0 ? '; not back within 80 s' : ''));
      { // the autopilot (Tony, builds 71 and 73): it holds the height it was switched on at with the throttle alone, at about the pull of level flight
        const P = planeFromBuild(Object.assign(sampleTwin(), { bands: 200 })), T = findTrim(P), s = createSim(P, T, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(P), tmax: 70, spider: false, maxTrim: true });
        for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; for (const mo of s.motors) { mo.off = false; mo.cmd = 0.5; mo.brake = 0.5; }
        for (let i = 0; i < 2 * PHYS.rate; i++) step(s, dt); setAutopilot(s, true); const z0 = s.state.p[2]; let lo = 0, hi = 0;
        for (let i = 0; i < 60 * PHYS.rate && !s.done; i++) { step(s, dt); if (i > 30 * PHYS.rate) { lo = Math.min(lo, s.state.p[2] - z0); hi = Math.max(hi, s.state.p[2] - z0); } }
        const drag = P.m * PHYS.g / T.ld;
        // a surface's bends stop at its range: one prop full and the other idle, the rudder held at its stop the way the linkage leans
        const s2 = createSim(P, T, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(P), tmax: 10, spider: false }); for (const id in s2.tabs) s2.tabs[id].persist = s2.tabs[id].target; launch(s2, notchDraw(T.V, P.m), 0, 0, 0); s2.state.p[2] = 1000;
        for (const mo of s2.motors) { mo.off = false; mo.cmd = 0; mo.brake = 0; } s2.motors[0].cmd = 1; s2.motors[0].brake = 1;
        for (let i = 0; i < PHYS.rate; i++) { if (i === 30) holdTab(s2.tabs.rudder, Math.sign(s2.rudCounter || 1) * s2.tabs.rudder.max); step(s2, dt); }
        push('The autopilot holds its height with the throttle, at about the pull of level flight; a surface\'s bends stop at its range, and the gauges see it', !s.done && lo > -2 && hi < 2 && Math.abs(s.auto.pull / drag - 1) < 0.35 && !!(s2.atLimit && s2.atLimit.rudder !== undefined),
          'twin, 200 bands, trim on: after 30 s it stayed between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + ' m of its height, pulling ' + (s.auto.pull * 1000).toFixed(0) + ' mN against ' + (drag * 1000).toFixed(0) + ' mN of glide drag. Rudder held at its stop while the linkage leans ' + (s2.rudCounter / D2R).toFixed(1) + ' deg more: stopped at its range ' + !!(s2.atLimit && s2.atLimit.rudder !== undefined));
      }
    }
    // 11i. the river: the sample clears the canyon wall and flies on over the first long flat (the stairs, build 64)
    {
      const MP = planeFromBuild(sampleBuild()), mt = findTrim(MP), rc = makeCourse(tr, 3, { kind: 'river', span: MP.span, trees: false, pickups: false, thermals: false, bends: false });
      const off = (turns) => { const sm = createSim(MP, mt, rc, { turns: turns, tmax: 25 }); for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target; launchFromEdge(sm, mt.V); if (sm.motors) for (const mo of sm.motors) mo.brake = 0.5; while (!sm.done) step(sm, dt); return sm; }; // half levers: full levers loop the plane now (Tony wants that), so they are not a straight flight
      const g = off(0), p = off(320), sl = (rc.h(0, 25) - rc.h(0, 385)) / 360;
      push('The river: the sample clears the canyon wall with no hands and flies on over the flat below it', g.state.p[1] > 40 && p.state.p[1] > 40 && Math.abs(sl) < 0.005,
        'gliding: ' + g.state.p[1].toFixed(0) + ' m out after ' + g.state.t.toFixed(0) + ' s (' + g.done.text + ') With 320 turns: ' + p.state.p[1].toFixed(0) + ' m. The floor falls ' + (sl * 100).toFixed(1) + '% (flat); the sample glides at ' + (100 / mt.ld).toFixed(1) + '%');
    }
    // 11j. the big twin: two hulls and two tails; it trims and glides farther than the sample; its props turn opposite ways
    {
      const SB = sampleBig(), BP = planeFromBuild(SB), bt = findTrim(BP), MP = planeFromBuild(sampleBuild()), mt = findTrim(MP), rd = buildReadout(SB);
      const run = (brL, brR, gain, secs) => { const sm = createSim(BP, bt, null, { turns: 300 }); for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target; if (!gain) sm.trimGain = 0;
        launch(sm, notchDraw(bt.V, BP.m), 0, 0, 0); sm.state.p[2] = 1000; sm.motors[0].brake = brL; sm.motors[1].brake = brR;
        let worst = 0, h0 = flightData(sm).heading, turn = 0, share1 = 0; for (let i = 0; i < secs * PHYS.rate; i++) { step(sm, dt); if (i === PHYS.rate - 1) share1 = sm.motors[0].thrust / Math.max(1e-12, sm.motors[1].thrust); const d = flightData(sm); worst = Math.max(worst, Math.abs(d.bank)); let dh = d.heading - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; turn += dh; h0 = d.heading; }
        return { sm: sm, worst: worst, turn: turn, share1: share1 }; };
      const both = bt.ok ? run(0, 0, false, 3) : null, leftHeld = bt.ok ? run(1, 0, true, 3) : null;
      push('The big twin trims, glides farther than the sample, and its two props cancel their twist', bt.ok && bt.stable && rd.valid && BP.props.length === 2 && bt.ld > mt.ld && both.worst < 10 * D2R,
        bt.ok ? BP.props.length + ' props, ' + SB.sticks.length + ' matchsticks, ' + (BP.m * 1000).toFixed(1) + ' g, wing ' + (BP.wingArea * 1e4).toFixed(0) + ' cm², span ' + (BP.span * 1000).toFixed(0) + ' mm, ' + BP.model.N + ' lattice panels. Glide ' + bt.ld.toFixed(2) + ' at ' + bt.V.toFixed(2) + ' m/s (sample ' + mt.ld.toFixed(2) + ' at ' + mt.V.toFixed(2) + '), margin ' + (bt.sm * 100).toFixed(0) + '%. Both props running, no torque trim: worst bank ' + (both.worst / D2R).toFixed(1) + ' deg' : 'no trim');
      if (bt.ok) {
        const lt = leftHeld.sm.motors;
        const share = leftHeld.share1;
        push('At standby a prop idles at 1% of its full pull and keeps most of its band; standby on one side turns the plane toward it', lt[0].turns > 290 && lt[0].thrust > 0 && share > 0.005 && share < 0.03 && lt[1].turns < 290 && leftHeld.turn > both.turn + 0.2,
          'left prop at standby 3 s: its band kept ' + lt[0].turns.toFixed(0) + ' turns and, after 1 s, pulled ' + (share * 100).toFixed(1) + '% of the right prop at full, which ran to ' + lt[1].turns.toFixed(0) + '. Turn in 3 s: ' + (leftHeld.turn / D2R).toFixed(0) + ' deg with the left at standby, ' + (both.turn / D2R).toFixed(0) + ' deg with both at full (positive is left)');
      }
      // the sweep: a pickup 0.5 m to the side of the flight line
      const sweep = (P, T) => { const z6 = 5 - 6 * Math.tan(-T.gamma), c = makeCourse(tr, 1, { trees: false, thermals: false, bends: false, pickups: [{ id: 1, kind: 'band', p: [0.5, 6, z6] }] }), sm = createSim(P, T, c, { tmax: 3 }); sm.wind = null;
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target; launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p = [0, 0, 5]; while (!sm.done) step(sm, dt); return sm.found.bands; };
      if (bt.ok) push('A wider frame sweeps a wider path: the twin picks up a band 0.5 m off its line, the sample does not', sweep(BP, bt) === 1 && sweep(MP, mt) === 0, 'twin ' + sweep(BP, bt) + ', sample ' + sweep(MP, mt) + ' (reach ' + PHYS.course.grabRadius + ' m from any part of the plane)');
    }
    // 11k. each prop is matched to its plane, so its bands turn into thrust
    {
      const eff = (P) => { const T = findTrim(P), sm = createSim(P, T, null, { turns: Math.round(0.8 * motorMaxTurns(P)) }); for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p[2] = 1000; if (sm.motors) for (const mo of sm.motors) mo.brake = 0; let t = 0;
        while (sm.motors.some((mo) => mo.turns > 0) && t < 60) { step(sm, dt); t += dt; }
        const sp = sm.motors.reduce((a, mo) => a + mo.spent, 0), wk = sm.motors.reduce((a, mo) => a + mo.work, 0); return { D: P.motor.D, t: t, eff: sp > 0 ? wk / sp : 0 }; };
      const a = eff(planeFromBuild(sampleBuild())), b = eff(planeFromBuild(sampleBig()));
      push('Each prop is matched to its plane, so the bands turn into thrust', a.eff > 0.4 && b.eff > 0.4,
        'sample: ' + (a.D * 1000).toFixed(0) + ' mm prop, its band ran ' + a.t.toFixed(1) + ' s at ' + (a.eff * 100).toFixed(0) + '% efficiency. Twin: ' + (b.D * 1000).toFixed(0) + ' mm props, ' + b.t.toFixed(1) + ' s at ' + (b.eff * 100).toFixed(0) + '%');
    }
    // 11m. the props start held: the bands keep their turns until a lever opens a brake, then that band runs
    {
      const BP = planeFromBuild(sampleBig()), bt = findTrim(BP), sm = createSim(BP, bt, null, { turns: 300 });
      for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
      launch(sm, notchDraw(bt.V, BP.m), 0, 0, 0); sm.state.p[2] = 1000;
      for (let i = 0; i < PHYS.rate; i++) step(sm, dt);
      const held = sm.motors.map((mo) => mo.turns), idle = sm.motors[1].rps;
      sm.motors[1].turns = 300; sm.motors[1].brake = 0.75; for (let i = 0; i < PHYS.rate; i++) step(sm, dt);
      const half = sm.motors[1].rps; sm.motors[1].turns = 300; sm.motors[1].brake = 0; for (let i = 0; i < PHYS.rate; i++) step(sm, dt);
      const full = sm.motors[1].rps;
      push('The props start at standby, and a lever raises the governor\'s speed by degrees up to full', held.every((x) => x < 300 && x > 290) && idle > 0 && half > idle && full > half && full <= BP.motor.nMax * 1.001,
        'after 1 s at standby: ' + held.map((x) => x.toFixed(1)).join(' and ') + ' turns left of 300, the props idling at ' + idle.toFixed(0) + ' rev/s. Right lever a quarter open: ' + half.toFixed(0) + ' rev/s; full: ' + full.toFixed(0) + ' rev/s (governor ' + BP.motor.nMax.toFixed(0) + ')');
    }
    // 11n. glue lets a flat frame flex a little; a covered triangle truss barely moves; and a wobble dies down fast
    {
      const tw = frameRead(sampleBig()), ts = frameRead(sampleTruss()), gl = frameRead(sampleBuild());
      push('A flat frame flexes a little; a covered triangle truss barely moves', tw.sag > 0.002 && ts.sag < 0.001 && tw.sag > 3 * ts.sag,
        'in level flight the 93-stick flat twin bends ' + (tw.sag * 1000).toFixed(1) + ' mm, glue at ' + (tw.glue * 100).toFixed(0) + '% of its strength; the 27-stick glider ' + (gl.sag * 1000).toFixed(1) + ' mm, ' + (gl.glue * 100).toFixed(0) + '%; the truss plane ' + (ts.sag * 1000).toFixed(2) + ' mm, ' + (ts.glue * 100).toFixed(0) + '%');
      const fly = (B) => { const P = planeFromBuild(B), T = findTrim(P), c = makeCourse(tr, 2, { kind: 'river', span: P.span, trees: false, thermals: false, pickups: false, bends: false }), sm = createSim(P, T, c, { tmax: 10, flex: true });
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p = [0, 200, c.h(0, 200) + 25]; let bend = 0;
        while (!sm.done) { step(sm, dt); if (sm.flex) { const u = flexDisp(sm); for (let i = 0; i < u.length; i += 3) bend = Math.max(bend, Math.hypot(u[i], u[i + 1], u[i + 2])); } }
        return { sm: sm, bend: bend, glue: sm.events.filter((e) => /glue/.test(e.what)).length }; };
      const a = fly(sampleBig()), b = fly(sampleTruss());
      push('In gusty air the flat twin flexes a few millimeters, the truss plane under one, and no glue gives way', a.bend > 0.002 && a.bend < 0.015 && b.bend < 0.0015 && a.glue === 0 && b.glue === 0 && a.sm.done.kind === 'time' && b.sm.done.kind === 'time',
        'over 10 s with no hands: the twin bent up to ' + (a.bend * 1000).toFixed(1) + ' mm, the truss plane ' + (b.bend * 1000).toFixed(2) + ' mm');
      // a wobble: bend the twin's softest shape to 10 mm in still air and let go
      const P = planeFromBuild(sampleBig()), T = findTrim(P), glideOff = () => { const s = createSim(P, T, null, { flex: true }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; for (let i = 0; i < 60; i++) step(s, dt); return s; };
      const amp = (s) => { const u = flexDisp(s); let m2 = 0; for (let i = 0; i < u.length; i += 3) m2 = Math.max(m2, Math.hypot(u[i], u[i + 1], u[i + 2])); return m2; };
      const sm = glideOff(), calm = glideOff(), base = amp(sm), f0 = sm.flex.m.phi[0]; let pk = 0; // a twin flight with no kick shows the bend the glide itself puts in
      for (let i = 0; i < f0.length; i += 3) pk = Math.max(pk, Math.hypot(f0[i], f0[i + 1], f0[i + 2]));
      sm.flex.eta[0] += 0.01 / pk; const kick = amp(sm); let late = 0;
      for (let i = 0; i < PHYS.rate; i++) { step(sm, dt); step(calm, dt); if (i >= 0.75 * PHYS.rate) late = Math.max(late, Math.abs(amp(sm) - amp(calm))); }
      push('A wobble dies down within a second', late < 0.1 * Math.abs(kick - base), 'kicked to ' + (kick * 1000).toFixed(1) + ' mm (' + (sm.flex.m.w[0] / 2 / Math.PI).toFixed(1) + ' Hz); in the last quarter of the second it swung ' + (late * 1000).toFixed(2) + ' mm from its glide shape');
    }
    // 11o. the big truss planes trim, glide straight with no hands in gusts, and their frames hold
    for (const [name, B] of [['twin', sampleTwin()], ['truss triple', sampleTrussTriple()], ['truss quad', sampleTrussQuad()], ['quint', sampleQuint()], ['B-52', sampleB52()]]) {
      const P = planeFromBuild(B), T = findTrim(P), c = makeCourse(tr, 2, { kind: 'river', span: P.span, trees: false, thermals: false, pickups: false, bends: false });
      let res = 'no trim';
      if (T.ok && T.stable) {
        const sm = createSim(P, T, c, { tmax: 10, flex: true, spider: false }); // the plane's own hands-off flight: the spider would follow the valley's bends
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p = [0, 200, c.h(0, 200) + 25]; let bank = 0;
        while (!sm.done) { step(sm, dt); bank = Math.max(bank, Math.abs(flightData(sm).bank)); }
        res = { on: sm.state.p[1] - 200, aside: sm.state.p[0], bank: bank, glue: sm.events.filter((e) => /glue/.test(e.what)).length, done: sm.done.kind };
      }
      push('The ' + name + ' trims, glides straight with no hands in gusts, and its frame holds', typeof res === 'object' && res.done === 'time' && res.on > 30 && Math.abs(res.aside) < 10 && res.glue === 0,
        B.sticks.length + ' matchsticks, ' + P.props.length + ' props, ' + (P.m * 1000).toFixed(1) + ' g, span ' + (P.span * 1000).toFixed(0) + ' mm; glide ' + (T.ld ? T.ld.toFixed(2) : '-') + ' at ' + (T.V ? T.V.toFixed(2) : '-') + ' m/s' + (typeof res === 'object' ? '; in 10 s it went ' + res.on.toFixed(0) + ' m on and ' + res.aside.toFixed(1) + ' m aside, worst bank ' + (res.bank / D2R).toFixed(0) + ' deg' : ''));
    }
    // 11p. Captain Chris P. Hamster: he winds held props one at a time to full, stays put while every prop runs, camps at the
    // middle hull of a three-hull plane once all are full, and the trim keeps the plane level as he runs
    {
      const ride = (B, setup, secs) => { const P = planeFromBuild(B), T = findTrim(P), sm = createSim(P, T, null, { turns: 100, hamster: true });
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p[2] = 1000; setup(sm);
        const at0 = sm.ham.at.slice(), order = []; let bank = 0, spread = 0, camp = null;
        for (let i = 0; i < secs * PHYS.rate; i++) { step(sm, dt); bank = Math.max(bank, Math.abs(flightData(sm).bank)); spread = Math.max(spread, Math.abs(sm.ham.at[0])); if (sm.ham.task === 'camp' && !camp) camp = { at: sm.ham.at.slice(), full: sm.motors.every((m) => motorEnergy(sm.P, m.turns) >= 0.9 * motorEnergy(sm.P, PHYS.motor.snapFrom * motorMaxTurns(sm.P))) }; if (sm.ham.winding >= 0 && order[order.length - 1] !== sm.ham.winding) order.push(sm.ham.winding); }
        return { sm: sm, bank: bank, order: order, at0: at0, spread: spread, camp: camp, full: PHYS.motor.snapFrom * motorMaxTurns(sm.P) }; };
      const a = ride(Object.assign(sampleTwin(), { bands: 10 }), () => {}, 360), b = ride(sampleTwin(), (sm) => { for (const m of sm.motors) m.brake = 0; }, 4), c = ride(sampleTrussTriple(), (sm) => { const f = PHYS.motor.snapFrom * motorMaxTurns(sm.P); for (const m of sm.motors) m.turns = f; }, 15); // full: he goes to the middle hull and camps // a: ten bands, since on one band a prop at standby spends about 0.8% of it a second, half what he winds
      const allFull = (r) => r.sm.motors.every((m) => motorEnergy(r.sm.P, m.turns) >= 0.85 * motorEnergy(r.sm.P, r.full)), mid = c.sm.P.decks[1].deck; // he keeps each within 10% of full, so the check allows for the one he is about to go back to
      push('Captain Chris P. Hamster winds the props at standby in turn to full, and his weight rolls the plane as he runs', allFull(a) && a.order.length >= 2,
        'twin, both props held at 100 turns: he wound props ' + a.order.join(', ') + ' to within 10% of full in ' + a.sm.state.t.toFixed(0) + ' s; he ran as far as ' + (a.spread * 1000).toFixed(0) + ' mm from the middle; worst bank ' + (a.bank / D2R).toFixed(1) + ' deg');
      push('He stays put while every prop runs, and camps at the middle hull once all are full', len(sub(b.sm.ham.at, b.at0)) < 1e-6 && !!c.camp && c.camp.full && len(sub(c.camp.at, mid)) < 1e-4,
        'all props open: he moved ' + (len(sub(b.sm.ham.at, b.at0)) * 1000).toFixed(1) + ' mm. Triple, every prop within 10% of full: he wound ' + c.order.length + ' props and camped ' + (c.camp ? (len(sub(c.camp.at, mid)) * 1000).toFixed(1) + ' mm from the middle hull\'s spot' : 'nowhere'));
      // a tap: a pickup within reach comes aboard; one beyond reach does not
      const TP = PHYS.course.tapRange, P = planeFromBuild(sampleTwin()), T = findTrim(P), c2 = makeCourse(tr, 1, { trees: false, thermals: false, bends: false, pickups: [{ id: 1, kind: 'band', p: [0, 0.5 * TP, -5] }, { id: 2, kind: 'band', p: [0, 2 * TP, -5] }] });
      const sm = createSim(P, T, c2, {}); launch(sm, notchDraw(T.V, P.m), 0, 0, 0); sm.state.p = [0, 0, -5];
      const near = collectPickup(sm, 1), far = collectPickup(sm, 2);
      push('A tap collects a pickup within reach, and not one beyond it', near && !far && sm.found.bands === 1, 'reach ' + TP + ' m: the band at ' + (0.5 * TP).toFixed(0) + ' m came aboard, the one at ' + (2 * TP).toFixed(0) + ' m did not');
    }
    // 11r. the tail's foils bend like the wing's: the elevators hold the pitch trim, so the wing tabs rest near neutral for roll;
    // a prop lever opens its brake over 3 s and sets it in a quarter second; the hamster winds the emptiest held prop first
    {
      const P = planeFromBuild(sampleTwin()), T = findTrim(P), up = (e) => { const s = createSim(P, T, null, {}); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000;
        for (let i = 0; i < 1.5 * PHYS.rate; i++) step(s, dt); // settle into the glide, then bend the tail foils for 1 s: the angle of attack follows
        for (let i = 0; i < PHYS.rate; i++) { holdTab(s.tabs.elev, s.tabs.elev.persist + e); step(s, dt); } return flightData(s).alpha; };
      const pu = up(10), pd = up(-10), p0 = up(0);
      push('The tail foils bend like the wing foils: the trim sets them with the wing tabs, and they raise and lower the angle of attack', T.ok && T.stable && pu > p0 + 3 * D2R && pd < p0 - 3 * D2R,
        'twin: trimmed with its wing tabs at ' + T.tabTarget.trimL.toFixed(1) + ' deg and its one elevator at ' + T.tabTarget.elev.toFixed(1) + ' deg; angle of attack after 1 s of 10 deg up / none / 10 deg down: ' + (pu / D2R).toFixed(0) + ' / ' + (p0 / D2R).toFixed(0) + ' / ' + (pd / D2R).toFixed(0) + ' deg');
      const s = createSim(P, T, null, { turns: 100 }); launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; s.motors[0].cmd = 0;
      for (let i = 0; i < 0.75 * PHYS.rate; i++) step(s, dt);
      const mid = s.motors[0].brake; for (let i = 0; i < 0.75 * PHYS.rate; i++) step(s, dt);
      const half = s.motors[0].brake; for (let i = 0; i < 0.8 * PHYS.rate; i++) step(s, dt);
      const open = s.motors[0].brake; s.motors[0].cmd = 1; for (let i = 0; i < 0.3 * PHYS.rate; i++) step(s, dt);
      push('A prop lever opens its brake over 1.5 s and sets it fast', Math.abs(mid - 0.5) < 0.05 && Math.abs(half) < 0.05 && open === 0 && s.motors[0].brake === 1, 'brake after 0.75 s: ' + mid.toFixed(2) + ', after 1.5 s: ' + half.toFixed(2) + ', after 2.3 s: ' + open.toFixed(2) + ', 0.3 s after pulling back: ' + s.motors[0].brake.toFixed(2));
      const h = createSim(P, T, null, { turns: 100, hamster: true }); for (const id in h.tabs) h.tabs[id].persist = h.tabs[id].target; launch(h, notchDraw(T.V, P.m), 0, 0, 0); h.state.p[2] = 1000;
      h.motors[0].turns = 250; h.motors[1].turns = 60; let first = -1; // the right prop is the emptier
      for (let i = 0; i < 20 * PHYS.rate && first < 0; i++) { step(h, dt); if (h.ham.winding >= 0) first = h.ham.winding; }
      push('The hamster winds the emptiest held prop first', first === 1, 'left prop at 250 turns, right at 60: he went to prop ' + first + ' first');
    }
    // 11s. a governor holds each prop to its matched speed and gears the band down: a gentler peak, a longer run, no energy
    // lost to it; the hamster charges only fully braked props and takes turns; sticks that break together come off in one rebuild
    {
      const run = (bands) => { const P = planeFromBuild(Object.assign({}, sampleBuild(), { bands: bands })), T = findTrim(P), s = createSim(P, T, null, { turns: Math.round(PHYS.motor.snapFrom * motorMaxTurns(P)) });
        for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; s.motors[0].brake = 0; const E0 = motorEnergy(P, s.motors[0].turns);
        let peakN = 0, t = 0; for (let i = 0; i < 300 * PHYS.rate && s.motors[0].rps >= 0; i++) { step(s, dt); peakN = Math.max(peakN, s.motors[0].rps); if (s.motors[0].rps > 0) t = s.state.t; else if (t > 0) break; }
        return { peakN: peakN, t: t, nMax: P.motor.nMax, strands: P.motor.strands, lost: Math.abs(E0 - motorEnergy(P, s.motors[0].turns) - s.motors[0].spent) / E0 }; };
      const one = run(1), m4 = { motor: { bands: 4, strands: 2, winds: 0 } }, m8 = { motor: { bands: 8, strands: 2, winds: 0 } }; // past the strands take-off needs, more bands only add length
      push('A governor holds each prop to its matched speed, the band keeps what the prop does not use, and bands past what take-off needs run longer', one.peakN <= one.nMax * 1.001 && one.lost < 0.02 && Math.abs(motorMaxTurns(m8) - 2 * motorMaxTurns(m4)) <= 1 && Math.abs(motorEnergy(m8, motorMaxTurns(m8)) / motorEnergy(m4, motorMaxTurns(m4)) - 2) < 0.01 && Math.abs(motorTorque(m8, motorMaxTurns(m8) / 2) / motorTorque(m4, motorMaxTurns(m4) / 2) - 1) < 0.01,
        'small glider at full, wound to the snap mark: the prop peaks at ' + one.peakN.toFixed(0) + ' rev/s (governor ' + one.nMax.toFixed(0) + '), one band runs ' + one.t.toFixed(0) + ' s; on two strands, 8 bands take ' + motorMaxTurns(m8) + ' turns to 4 bands\' ' + motorMaxTurns(m4) + ' at the same torque; the band\'s energy all went to the prop (' + (one.lost * 100).toFixed(1) + '% unaccounted)');
      const Ph = planeFromBuild(sampleTwin()), Th = findTrim(Ph), full = PHYS.motor.snapFrom * motorMaxTurns(Ph);
      const go = (setup, secs) => { const s = createSim(Ph, Th, null, { turns: 1, hamster: true }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(Th.V, Ph.m), 0, 0, 0); s.state.p[2] = 1000; setup(s);
        const order = []; let gap = 0; for (let i = 0; i < secs * PHYS.rate; i++) { step(s, dt); const w = s.ham.winding; if (w >= 0 && order[order.length - 1] !== w) order.push(w); if (order.length >= 2) gap = Math.max(gap, Math.abs(s.motors[0].turns - s.motors[1].turns) / full); } return { s: s, order: order, gap: gap }; };
      const ta = go((s) => { s.motors[0].turns = 0.3 * full; s.motors[1].turns = 0.35 * full; }, 40), tb = go((s) => { s.motors[0].turns = 0.5 * full; s.motors[1].turns = 0.2 * full; s.motors[1].brake = 0; }, 5);
      const tc2 = go((s) => { s.motors[0].turns = 0.2 * full; s.motors[1].turns = 0.6 * full; for (const m of s.motors) m.off = true; }, 150), e0 = motorEnergy(Ph, tc2.s.motors[0].turns) / motorEnergy(Ph, full), e1 = motorEnergy(Ph, tc2.s.motors[1].turns) / motorEnergy(Ph, full);
      push('The hamster fills each prop to full before he moves on, the emptiest first; props that are off keep their charge, so he fills them all', ta.order[0] === 0 && tb.order.length >= 1 && tb.order.every((i) => i === 0) && tc2.order.slice(0, 2).join() === '0,1' && e0 > 0.97 && e1 > 0.97,
        'both at standby at 30% and 35% of their turns: he wound props ' + ta.order.slice(0, 8).join(', ') + (ta.order.length > 8 ? ', ...' : '') + '; with the emptier prop at full, he wound only prop ' + (tb.order.join(', ') || 'none') + '. Both off at 20% and 60%: he wound props ' + tc2.order.join(', ') + ', and after 150 s they hold ' + (e0 * 100).toFixed(0) + '% and ' + (e1 * 100).toFixed(0) + '%');
      const P = planeFromBuild(sampleTwin()), T = findTrim(P), s = createSim(P, T, null, { flex: true, spider: false }); launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; // no spider: this test is about breaks coming off together
      let rebuilds = 0, last = s.P; const tips = P.build.sticks.filter((k) => Math.abs(k.a[0]) > 0.25 || Math.abs(k.b[0]) > 0.25).slice(0, 3); // three sticks at the wing tips
      removeSticks(s, [tips[0]], 'test'); step(s, dt); removeSticks(s, [tips[1]], 'test'); removeSticks(s, [tips[2]], 'test');
      let worst = 0; for (let i = 0; i < 1.6 * PHYS.rate; i++) { const t0 = Date.now(); step(s, dt); worst = Math.max(worst, Date.now() - t0); if (s.P !== last) { rebuilds++; last = s.P; } }
      push('Sticks that break within a quarter second come off together, in one rebuild', rebuilds === 1 && s.P.build.sticks.length === P.build.sticks.length - 3 && !!s.flex,
        'three breaks: ' + rebuilds + ' rebuild, ' + (P.build.sticks.length - s.P.build.sticks.length) + ' sticks gone, the frame bends again after 1 s: ' + !!s.flex + '; slowest step ' + worst + ' ms');
    }
    // 11t. each motor gets the strands its plane needs to take off at full power; a plane at rest with turns left is not done;
    // a rubber band picked up in flight gives every prop a tenth of a full band's energy
    {
      const rows = [['twin', sampleTwin], ['quint', sampleQuint]].map(([nm, fn]) => { const P = planeFromBuild(Object.assign({}, fn(), { bands: 4 })), T = findTrim(P), s = createSim(P, T, null, { turns: Math.round(PHYS.motor.snapFrom * motorMaxTurns(P)) });
        for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 1000; for (const m of s.motors) m.brake = 0; step(s, dt);
        return { nm: nm, strands: P.motor.strands, D: P.motor.D, pull: s.motors.reduce((a, m) => a + m.thrust, 0), drag: P.m * PHYS.g / T.ld }; });
      const P = planeFromBuild(sampleTwin()), T = findTrim(P), dtr = riverRef(), c = makeCourse(dtr, 2, { kind: 'river', span: P.span, trees: false, thermals: false, pickups: false, bends: false });
      const s = createSim(P, T, c, { turns: 100 }); launch(s, notchDraw(T.V, P.m), 0, 0, 0); const y0 = c.runway.y + 3, low = P.pts.reduce((m, p) => Math.min(m, p[2]), 0);
      s.state.p = [0, y0, c.h(0, y0) - low + 0.002]; s.state.v = [0, 0, 0]; s.state.w = [0, 0, 0]; s.state.q = [1, 0, 0, 0];
      for (let i = 0; i < (PHYS.course.stopTime + 1) * PHYS.rate && !s.done; i++) step(s, dt);
      const f = PHYS.motor.snapFrom * motorMaxTurns(P), Ef = motorEnergy(P, f); s.motors[0].turns = 0.3 * f; const e0 = motorEnergy(P, s.motors[0].turns) / Ef;
      takePickup(s, { id: 'test-band', kind: 'band' }); const e1 = motorEnergy(P, s.motors[0].turns) / Ef;
      push('Each motor gets the strands its plane needs to take off at full power; a plane at rest with turns left flies on; a picked-up band gives every prop 10%', rows.every((r) => r.pull > 1.2 * r.drag) && !s.done && Math.abs(e1 - e0 - 0.1) < 0.005,
        rows.map((r) => r.nm + ' with 4 bands a prop: ' + r.strands + ' strands, ' + (r.D * 1000).toFixed(0) + ' mm props, full pull ' + (r.pull * 1000).toFixed(0) + ' mN against ' + (r.drag * 1000).toFixed(0) + ' mN of glide drag').join('; ') + '. At rest on the strip with turns left: ' + (s.done ? s.done.text : 'still flying') + '. A band picked up: a prop went from ' + (e0 * 100).toFixed(0) + '% to ' + (e1 * 100).toFixed(0) + '%');
    }
    // 11u. a hard knock shears the frame at its weak cut and the part beyond hangs on by a hinge; the spider pulls it back,
    // puts back the sticks and paper one at a time, and trims the plane again; stopped with every prop on and empty and not
    // enough plane to fly is the end
    {
      const Pp = planeFromBuild(sampleTwin()), Tp = findTrim(Pp), cp = makeCourse(riverRef(), 2, { kind: 'river', span: Pp.span, trees: false, thermals: false, pickups: false, bends: false });
      const sp = createSim(Pp, Tp, cp, { tmax: 3, spider: false }); launch(sp, notchDraw(Tp.V, Pp.m), 0, 0, 0); sp.wind = null;
      sp.state.q = [Math.cos(0.15), 0, Math.sin(0.15), 0]; const Rq = qToM(sp.state.q), lowZ = Pp.pts.concat((Pp.gear || []).map((g) => g.r)).reduce((m, r) => Math.min(m, mv(Rq, r)[2]), 0), y0 = cp.runway.y + 3; // rolled, so a wing tip strikes first: the landing gear (build 68) takes a tail-first blow on its pin
      sp.state.p = [0, y0, cp.h(0, y0) - lowZ + 0.005]; sp.state.v = [0, 3, -4]; sp.state.w = [0, 0, 0];
      while (!sp.done) step(sp, dt);
      const ev = sp.events.map((e) => e.what), firstShear = ev.findIndex((w) => /sheared, hinged/.test(w)), lostFirst = firstShear >= 0 ? (ev.slice(firstShear).find((w) => /sheared the frame/.test(w)) || '') : '';
      const nLost = +((lostFirst.match(/: (\d+) sticks/) || [0, 0])[1]);
      push('A hard knock shears the frame at its weak cut, and the part beyond hangs on by a hinge; a second knock on the loose part tears it away', /hinged/.test(ev.find((w) => /^the frame sheared/.test(w)) || '') && nLost > 0 && sp.done.kind !== 'broken',
        'P-38 dropped wing tip first at 4 m/s down: ' + (lostFirst || 'no shear') + '. In all ' + (Pp.build.sticks.length - sp.P.build.sticks.length) + ' of ' + Pp.build.sticks.length + ' sticks lost; ' + sp.done.text);
      const Pt = planeFromBuild(sampleTwin()), Tt = findTrim(Pt), sm = createSim(Pt, Tt, null, { tmax: 400 }); for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
      launch(sm, notchDraw(Tt.V, Pt.m), 0, 0, 0); sm.state.p[2] = 3000; step(sm, dt);
      let tip = null; Pt.build.sticks.forEach((s, i) => { const m2 = sub(mul(add(s.a, s.b), 0.5), Pt.cg); if (!tip || m2[0] > tip.m[0]) tip = { i: i, m: m2 }; });
      const sheared = checkCuts(sm, [0, 0, 40], tip.m, 'a test knock from below'), n0 = Pt.build.sticks.length; // the cut opens upward, so the lift swings the part open
      let t0 = null, swing = 0, webbed = null, held = null, loose = false;
      for (let i = 0; i < 400 * PHYS.rate && !sm.done; i++) {
        step(sm, dt);
        const f = sm.folds[0];
        if (f && f.state !== 'held') { swing = Math.max(swing, Math.abs(f.th)); loose = loose || !sm.flyable; }
        if (f && webbed === null && f.webs.every((w) => w.on)) webbed = sm.state.t;
        if (f && held === null && f.state === 'held') held = sm.state.t;
        if (sm.B0 && sm.P.build.sticks.length === n0 && !sm.folds.length && sm.P.build.skins.length === sm.B0.skins.length && !sm.spider.task) { t0 = sm.state.t; break; }
      }
      const mend = sm.events.filter((e) => /spider/.test(e.what)).map((e) => e.what), pulled = mend.findIndex((w) => /into place/.test(w)), put = mend.findIndex((w) => /put back/.test(w));
      push('A part sheared loose hangs on its hinge until the spider\'s webs catch it; the spider reels it into place, puts back its sticks and paper, and the plane is trimmed again', sheared && /caught/.test(mend[0]) && pulled > 0 && put > pulled && loose && t0 !== null && sm.flyable && sm.trim.ok,
        'twin, a knock from below on a wing tip: the tip swung up to ' + (swing / D2R).toFixed(1) + ' deg' + (loose ? ', with not enough plane to fly while loose' : '') + '; caught at ' + (webbed === null ? '-' : webbed.toFixed(1)) + ' s, held in place at ' + (held === null ? '-' : held.toFixed(1)) + ' s; ' + mend.length + ' mending steps; whole again after ' + (t0 === null ? 'more than 400' : t0.toFixed(0)) + ' s, trimmed: ' + !!(sm.trim && sm.trim.ok) + ', enough to fly: ' + sm.flyable);
      const g = createSim(Pt, Tt, makeCourse(riverRef(), 2, { kind: 'river', span: Pt.span, trees: false, thermals: false, pickups: false, bends: false }), { turns: 1, tmax: 20 }); launch(g, notchDraw(Tt.V, Pt.m), 0, 0, 0); g.wind = null;
      const yg = g.course.runway.y + 3, lowG = Pt.pts.reduce((m, r) => Math.min(m, r[2]), 0); g.state.p = [0, yg, g.course.h(0, yg) - lowG + 0.003]; g.state.v = [0, 0, 0]; g.state.w = [0, 0, 0]; g.state.q = [1, 0, 0, 0];
      for (const m of g.motors) { m.off = false; m.brake = 0; m.turns = 0.5; } g.flyable = false; g.B0 = null; // stopped, every prop on and empty, and too broken to fly
      while (!g.done) step(g, dt);
      push('Stopped, with every prop on and nearly empty and not enough plane to fly, the game is over', g.done.kind === 'gameover', 'twin at rest: ' + g.done.text);
    }
    // 11w. the spider mends the tail first (everything behind the wing), then the wing's trailing edges, then the rest
    {
      const Pq = planeFromBuild(sampleTwin()), Tq = findTrim(Pq), sq = createSim(Pq, Tq, null, {}); launch(sq, notchDraw(Tq.V, Pq.m), 0, 0, 0); sq.state.p[2] = 3000;
      const rk = repairRanks(sq), Bq = Pq.build, mx = (s, k) => (s.a[k] + s.b[k]) / 2 - Pq.cg[k], yT = Math.min(...Bq.sticks.map((s) => mx(s, 1))), xR = Math.max(...Bq.sticks.map((s) => mx(s, 0)));
      const lost = Bq.sticks.filter((s) => (rk.stick.get(s.id) === 0 && mx(s, 1) < yT + 0.25 * (Pq.wingTE - yT)) || (rk.stick.get(s.id) > 0 && mx(s, 0) > 0.8 * xR)); // the back of the tail, and the right wing's tip
      rebuildAfterBreaks(sq, lost, 'a test');
      const order = [], nk = Bq.sticks.length, nsk = Bq.skins.length;
      let last = null, whole = false;
      for (let i = 0; i < 900 * PHYS.rate; i++) {
        sq.state.t += dt; spiderStep(sq, dt);
        const T = sq.spider && sq.spider.task;
        if (T && T !== last) order.push(T.kind === 'stick' ? rk.stick.get(T.s.id) : (T.kind === 'patch' ? rk.skin.get(T.k.id) : 9));
        last = T;
        if (!T && !sq.spider.pend && sq.P.build.sticks.length === nk && sq.P.build.skins.length === nsk) { whole = true; break; }
      }
      const inOrder = order.every((r, i) => i === 0 || r >= order[i - 1]), cnt = (k) => order.filter((r) => r === k).length;
      push('The spider mends the tail first, then the wing\'s trailing edges, then the rest', lost.length > 0 && whole && inOrder && cnt(0) > 0 && order[0] === 0,
        'P-38 without the back of its tail and its right wing tip (' + lost.length + ' sticks): ' + order.length + ' jobs: ' + cnt(0) + ' on the tail, then ' + cnt(1) + ' on trailing edges, then ' + cnt(2) + ' on the rest' + (inOrder ? '' : ', but out of order') + '; whole again: ' + whole);
      // 11x. the spider's webs catch a loose part a moment after it breaks: the starting spider at 0.9 s, the expected one at 0.5 s,
      // the best at 0.2 s; a test pilot holds the wings level with the tabs
      const catchRun = (level, speed, worst) => {
        const Pc = planeFromBuild(sampleQuint()), Tc = findTrim(Pc), sc = createSim(Pc, Tc, null, { tmax: 20, spiderLevel: level });
        for (const id in sc.tabs) sc.tabs[id].persist = sc.tabs[id].target;
        launch(sc, notchDraw(Tc.V, Pc.m), 0, 0, 0); sc.state.p[2] = 3000; sc.state.v = mul(sc.state.v, speed); step(sc, dt);
        let tip = null; for (const s of Pc.build.sticks) for (const e of [s.a, s.b]) { const m2 = sub(e, Pc.cg); if (!tip || m2[0] - 0.3 * m2[1] > tip[0] - 0.3 * tip[1]) tip = m2; } // the tip's trailing corner
        checkCuts(sc, [0, 0, 40], tip, 'a test knock from below');
        const f = sc.folds[0], links = f ? f.hinges.length : 0; let most = 0, bank = 0, held = null, at = null;
        if (worst && f && f.hinges.length > 1) removeSticks(sc, sc.P.build.sticks.filter((x) => f.hinges.slice(1).indexOf(x.id) >= 0), 'a second blow'); // a second blow leaves it on one link: the worst case
        while (f && !sc.done) {
          const d = flightData(sc), diff = clamp(-(0.4 * d.bank / D2R + 0.05 * sc.state.w[1] / D2R), -15, 15);
          if (sc.tabs.trimL && sc.tabs.trimR) { holdTab(sc.tabs.trimL, sc.tabs.trimL.persist - diff); holdTab(sc.tabs.trimR, sc.tabs.trimR.persist + diff); }
          step(sc, dt);
          bank = Math.max(bank, Math.abs(d.bank));
          if (!f.torn && f.state !== 'held') most = Math.max(most, Math.abs(f.th));
          if (at === null && (f.state === 'caught' || (f.state === 'held' && !f.torn))) at = Math.abs(f.th);
          if (f.torn || f.state === 'held') { held = f.torn ? null : sc.state.t; break; }
        }
        return { speed: speed, links: links, delay: f ? f.catchAt - f.t0 : null, at: at, most: most, bank: bank, held: held, torn: !!(f && f.torn) };
      };
      const common = [0, 1].map((lv) => catchRun(lv, 1.6, false)), runs = [[0, 1], [4 / 7, 1], [1, 1], [0, 1.6], [1, 1.6]].map((x) => catchRun(x[0], x[1], true));
      const fmt = (r) => (r.speed === 1 ? 'trim speed' : r.speed + 'x trim speed') + ', webs after ' + (r.delay === null ? '-' : r.delay.toFixed(2)) + ' s: ' + (r.torn ? 'it tore away first' : 'caught ' + (r.at === null ? '-' : (r.at / D2R).toFixed(1)) + ' deg out, ' + (r.most / D2R).toFixed(1) + ' deg at most, in place at ' + (r.held === null ? 'never' : r.held.toFixed(1) + ' s')) + ', worst bank ' + (r.bank / D2R).toFixed(0) + ' deg';
      push('A part on every member its cut pressed together holds even at speed; on one link, the worst case, its own zone\'s trim helps it hang on, and a faster spider catches it sooner', common.every((r) => !r.torn && r.held !== null) && runs[2].held !== null && runs[4].held !== null && runs[2].most < runs[0].most,
        'quint, a knock from below on the right wing tip, a pilot holding the wings level. On the ' + common[0].links + ' members the cut pressed, at 1.6x trim speed: ' + common.map(fmt).join('; ') + '. On one link: ' + runs.map(fmt).join('; '));
      // 11y. between jobs the spider steers down the valley and damps a roll, with its weight and nudges it lets go; it never sets the trim
      const refV = findTrim(planeFromBuild(sampleBuild())), flyV = (spider, secs, kick) => {
        const Pv = planeFromBuild(sampleTwin()), Tv = findTrim(Pv), cv = makeCourse(refV, 3, { kind: 'river', span: Pv.span, trees: false, pickups: false, thermals: false });
        const sv = createSim(Pv, Tv, cv, { turns: 0.9 * PHYS.motor.snapFrom * motorMaxTurns(Pv), tmax: secs, spider: spider });
        for (const id in sv.tabs) sv.tabs[id].persist = sv.tabs[id].target;
        launchFromEdge(sv, Tv.V); for (const mo of sv.motors) { mo.off = false; mo.brake = 0; mo.cmd = 1; }
        let off = 0, b2 = null;
        while (!sv.done) { if (kick && Math.abs(sv.state.t - 6) < dt / 2) sv.state.w[1] += kick; step(sv, dt); off = Math.max(off, Math.abs(sv.state.p[0] - cv.center(sv.state.p[1]))); if (kick && b2 === null && sv.state.t >= 8) b2 = flightData(sv).bank; }
        let moved = 0; for (const id in sv.tabs) moved = Math.max(moved, Math.abs(sv.tabs[id].persist - sv.tabs[id].target));
        return { off: off, y: sv.state.p[1], b2: b2, moved: moved };
      };
      const v0 = flyV(false, 40, 0), v1 = flyV(true, 40, 0), k0 = flyV(false, 12, 2), k1 = flyV(true, 12, 2);
      push('Between jobs the spider steers the plane down the valley and damps a roll, by reins from her seat, worked from the plane as it flies; she never sets the trim', v1.off < v0.off && Math.abs(k1.b2) < Math.abs(k0.b2) && v1.moved < 1e-9,
        'twin under power with no hands in the river valley, 40 s: ' + v0.y.toFixed(0) + ' m down it and up to ' + v0.off.toFixed(1) + ' m off the middle alone, ' + v1.y.toFixed(0) + ' m and ' + v1.off.toFixed(1) + ' m with the spider; 2 s after a sudden roll the bank was ' + (k0.b2 / D2R).toFixed(1) + ' deg alone and ' + (k1.b2 / D2R).toFixed(1) + ' deg with the spider; the trims moved ' + v1.moved.toFixed(2) + ' deg');
      // 11z. (retired at build 75 until the new break model replaces loose parts: Tony, call 3B at build 74)
      // 12a. birds by role: each tells its attack first; a turn in time makes a dash miss; the crow lands; a bird scared off flees, one killed falls limp
      const birdRun = (kind, then, turnWhen) => {
        const Pb = planeFromBuild(sampleTwin()), Tb = findTrim(Pb), cb = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: Pb.span, trees: false, pickups: false, thermals: false });
        const sb = createSim(Pb, Tb, cb, { turns: 0.9 * PHYS.motor.snapFrom * motorMaxTurns(Pb), tmax: 120 });
        for (const id in sb.tabs) sb.tabs[id].persist = sb.tabs[id].target;
        launchFromEdge(sb, Tb.V); for (const mo of sb.motors) { mo.off = false; mo.brake = 0; mo.cmd = 1; }
        sb.state.p[2] += 40; // the birds are the test: the plane starts 40 m higher over the river's flat, so its bands last the fight
        for (let i = 0; i < 2 * PHYS.rate; i++) step(sb, dt);
        const b = birdSpawn(sb, kind), told = {}, props0 = sb.P.props.length; b.from = b.p[1] - sb.state.p[1];
        while (!sb.done && sb.birds.length) { if (turnWhen && (typeof turnWhen === 'function' ? turnWhen(b) : b.mode === turnWhen) && !b.turned) { b.turned = true; sb.state.w[2] += 3; } told[b.mode] = (told[b.mode] || 0) + dt; step(sb, dt); if (then(sb, b)) break; }
        return { b: b, ev: sb.events.map((e) => e.what), told: told, props: sb.P.props.length, props0: props0, folds: sb.folds.length };
      };
      const hasEv = (r, re) => r.ev.some((w) => re.test(w));
      const harrier = birdRun('falcon', (sb, b) => b.n >= 1), harrierDodge = birdRun('falcon', (sb, b) => b.n >= 1, (b) => b.mode === 'shadow' && b.feinted);
      const nipper = birdRun('merlin', (sb, b) => b.n >= 1), dropper = birdRun('raven', (sb, b) => b.n >= 1);
      const butcher = birdRun('eagle', (sb, b) => { b.passes = 4; return b.n >= 4 || sb.events.some((e) => /raked/.test(e.what)); }), butcherDodge = birdRun('eagle', (sb, b) => b.n >= 1, (b) => b.mode === 'square' && b.locked); // the plane's own wobble decides whether a locked lane connects, so up to four passes
      const swarm = birdRun('starlings', (sb, b) => b.n >= 1), crow = birdRun('crow', (sb, b) => b.mode === 'perch' && b.t > 1);
      const nibbler = birdRun('raven', (sb, b) => b.nibbled !== undefined && sb.events.some((e) => /patched the paper/.test(e.what) && e.t > b.nibbled));
      const low = birdRun('merlin', (sb, b) => { if (b.mode === 'circle' && !b.sank) { b.sank = true; sb.state.p[2] = sb.course.h(sb.state.p[0], sb.state.p[1]) + 0.5 * PHYS.wind.canopy; } return b.mode === 'wait' || b.mode === 'leave'; }); // the plane drops into the trees
      const wave = (() => { // a wave of three: it flies in from ahead, each bird on its own cycle, and all break off when the plane drops into the trees
        const Pw = planeFromBuild(sampleTwin()), Tw = findTrim(Pw), cw = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: Pw.span, trees: false, pickups: false, thermals: false });
        const sw = createSim(Pw, Tw, cw, { turns: 0.9 * PHYS.motor.snapFrom * motorMaxTurns(Pw), tmax: 60 });
        for (const id in sw.tabs) sw.tabs[id].persist = sw.tabs[id].target;
        launchFromEdge(sw, Tw.V); for (const mo of sw.motors) { mo.off = false; mo.brake = 0; mo.cmd = 1; }
        sw.state.p[2] += 40; // over the river's flat, as for the birds above
        for (let i = 0; i < 2 * PHYS.rate; i++) step(sw, dt);
        birdWave(sw, 3);
        const from = Math.min(...sw.birds.map((b) => b.p[1] - sw.state.p[1])), busy = (b) => !['approach', 'circle', 'wait', 'leave', 'flee', 'dead', 'perch'].includes(b.mode), was = new Map(), hold = (f) => { sw.state.p[2] = sw.course.h(sw.state.p[0], sw.state.p[1]) + f * PHYS.wind.canopy; };
        let two = 0, starts = 0, sank = -1, rose = -1, lockAt = 0, waited = false, arrive = -1, after = -1;
        while (!sw.done && sw.birds.length && sw.state.t < 58) {
          if (sank >= 0 && rose < 0) hold(0.5); // held down in the trees
          step(sw, dt);
          if (sw.birds.filter(busy).length > 1) two++;
          for (const b of sw.birds) { if (busy(b) && !was.get(b)) { starts++; if (rose >= 0 && after < 0) after = sw.state.t - rose; } was.set(b, busy(b)); if (rose >= 0 && arrive < 0 && b.mode === 'circle') arrive = sw.state.t - rose; }
          if (sank < 0 && two > 0 && starts >= 3) sank = sw.state.t; // while two attack at once
          if (sank >= 0 && rose < 0 && sw.state.t - sank > 6) { waited = sw.birds.every((b) => b.mode === 'wait'); hold(2.5); step(sw, dt); rose = sw.state.t; lockAt = sw.lockIn; } // after 6 s in the trees, back out, 25 m up
          if (after >= 0) break;
        }
        return { from: from, two: two, starts: starts, waited: waited, lockAt: lockAt, arrive: arrive, after: after, ev: sw.events.map((e) => e.what) };
      })();
      push('A wave flies in from 100 m ahead and attacks on its own timing; in the trees it waits where it lost the plane; back out, the countdown tells when the first bird catches up, and none attacks before', wave.from > 80 && wave.two > 0 && wave.starts >= 3 && wave.waited && wave.arrive > 0 && wave.after >= wave.arrive - dt && Math.abs(wave.arrive - wave.lockAt) < Math.max(1.5, 0.5 * wave.lockAt),
        'it came from ' + wave.from.toFixed(0) + ' m ahead; ' + wave.starts + ' attacks began, two at once for ' + (wave.two * dt).toFixed(1) + ' s; after 6 s in the trees ' + (wave.waited ? 'all waited' : 'not all waited') + '; back out, the countdown read ' + wave.lockAt.toFixed(1) + ' s, the first bird caught up after ' + (wave.arrive < 0 ? 'never' : wave.arrive.toFixed(1) + ' s') + ' and attacked after ' + (wave.after < 0 ? 'never' : wave.after.toFixed(1) + ' s'));
    // ...
      const scared = birdRun('eagle', (sb, b) => { if (b.mode === 'square' && !b.scared) { b.scared = true; birdScare(sb, b); } return false; });
      const killed = birdRun('falcon', (sb, b) => { if (b.mode === 'shadow' && !b.killed) { b.killed = true; birdKill(sb, b); } return b.down; });
      const ok = {
        harrier: hasEv(harrier, /struck the (left|right) wing root/) && hasEv(harrier, /frame sheared, hinged/) && harrier.folds > 0 && (harrier.told.shadow || 0) > 1.5 && (harrier.told.feint || 0) > 0.5,
        dodge: hasEv(harrierDodge, /falcon missed/), nipper: !!nipper.b.taunt && (nipper.told.lock || 0) >= 1.4, dropper: hasEv(dropper, /drops a rock/) && (dropper.told.lineup || 0) >= 1.4,
        butcher: (butcher.told.square || 0) >= 2.1 && hasEv(butcher, /struck the tail as it passed over/) && !hasEv(butcher, /blade snapped/), butcherDodge: hasEv(butcherDodge, /golden eagle missed by/) && !hasEv(butcherDodge, /struck the tail/),
        nibble: hasEv(nibbler, /nibbled the (left|right) wing tip/), low: low.b.mode === 'wait', props: butcher.props <= butcher.props0, ahead: [harrier, nipper, butcher, swarm].every((r) => r.b.from > 0), retreat: (() => { const r = birdRun('merlin', (sb, b) => { if (b.mode === 'circle' && !b.sent) { b.sent = true; b.mode = 'leave'; b.t = 0; } return b.mode === 'leave' && b.t > 3; }); return r.b.mode === 'leave' && r.b.v[1] > 0; })(),
        swarm: hasEv(swarm, /starlings took 24 bites/) && swarm.b.order.length === 24 && [-1, 1].every((sd) => swarm.b.order.filter((v) => Math.sign(v) === sd).every((v, i, a) => !i || Math.abs(v) <= Math.abs(a[i - 1]) + 0.002)) && swarm.b.mode === 'leave', rake: hasEv(butcher, /raked the tail/), crow: crow.b.mode === 'perch', fled: !scared.b.down && scared.b.mode === 'flee', fell: !!killed.b.down
      };
      push('Birds by role: the harrier shadows, feints and shears a wing root, leaving the wing loose for the spider, and a turn makes it miss; the butcher rakes off half the tail; the nipper locks on and taunts; the dropper lines up before its rocks fall; the butcher squares up, locks its lane 1 s ahead, goes for the tail in two passes, and a turn after the lock dodges it; the swarm bites once each, from the outside in, and leaves; between attacks they circle and nibble a wing tip, which the spider patches; a plane in the trees makes them break off; the crow lands; a scared bird flees, a killed one falls', Object.values(ok).every((v) => v),
        Object.entries(ok).filter(([k, v]) => !v).map(([k]) => k + ' failed').join(', ') + (Object.values(ok).every((v) => v) ? 'all good: ' : '; ') + [harrier.ev.find((w) => /struck the (left|right) wing root/.test(w)) + ', ' + harrier.ev.find((w) => /frame sheared/.test(w)), butcher.ev.find((w) => /raked the tail/.test(w)), swarm.ev.find((w) => /took \d+ bites/.test(w)), harrierDodge.ev.find((w) => /falcon missed/.test(w)), nibbler.ev.find((w) => /nibbled/.test(w)), low.ev.find((w) => /lost sight/.test(w)), 'props ' + butcher.props0 + ' before the eagle and ' + butcher.props + ' after', 'the merlin: "' + nipper.b.taunt + '"', butcher.ev.find((w) => /eagle (struck|missed)/.test(w)), butcherDodge.ev.find((w) => /eagle missed/.test(w)), swarm.ev.find((w) => /swept past/.test(w)), dropper.ev.filter((w) => /rock/.test(w)).join(', ')].filter(Boolean).join('; '));
      // 12b. birds come to a plane that flies a minute above twice the treetops, and leave a low one alone
      const comeRun = (agl) => {
        const Pc = planeFromBuild(sampleTwin()), Tc = findTrim(Pc), cc = makeCourse(findTrim(planeFromBuild(sampleBuild())), 3, { kind: 'river', span: Pc.span, trees: false, pickups: false, thermals: false });
        const sc = createSim(Pc, Tc, cc, { birds: true }); launchFromEdge(sc, Tc.V);
        let at = null; for (let i = 0; i < 70 * PHYS.rate && at === null; i++) { const y = sc.state.p[1]; sc.state.p = [cc.center(y), y + 4 * dt, cc.h(cc.center(y), y) + agl]; sc.state.t += dt; birdsStep(sc, dt); if (sc.birds.length) at = sc.state.t; }
        return at;
      };
      const comeHigh = comeRun(1.2 * PHYS.birds.high * PHYS.wind.canopy), comeLow = comeRun(0.8 * PHYS.birds.high * PHYS.wind.canopy);
      push('Birds come to a plane that flies a minute above the treetops, and leave a lower one alone', comeHigh !== null && Math.abs(comeHigh - PHYS.birds.wait) < 0.1 && comeLow === null,
        'at ' + (1.2 * PHYS.birds.high * PHYS.wind.canopy).toFixed(0) + ' m over the ground the first bird came after ' + (comeHigh === null ? 'none in 70' : comeHigh.toFixed(1)) + ' s; at ' + (0.8 * PHYS.birds.high * PHYS.wind.canopy).toFixed(0) + ' m, ' + (comeLow === null ? 'none in 70 s' : 'one after ' + comeLow.toFixed(1) + ' s'));
    }
