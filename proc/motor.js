// The engine (build 164): a prop on a rubber motor with a governor, and the winding of its bands. Tony, 2026-12-15, asked if the game has engines yet: "The throttles are meant to
// control those, so it's a bit silly if we haven't."
// It is build 94's motor (port/b94/flight.js: motorFor, motorTorque, motorEnergy, propDrag, propSpeed, the motor's part of the step, and the hamster's wind), with the numbers of
// shared/phys.js's motor and hamster. Spec 9.2 and 10.1 hold Tony's rules:
// - A motor is strands side by side, each a chain of bands. A plane gets as many strands as it needs to pull liftOff times its glide's drag at full power. Bands past that add
//   length: a longer run, not more pull. Bands weigh nothing.
// - A governor holds the prop at the speed that the lever sets, between standby (a pull of idlePull of the full pull) and its full speed, and gears the band down, so the band
//   keeps what the prop does not take. When the band is too weak for the set speed it turns the prop straight through. A prop that is off stands still: its band keeps its turns,
//   and its blades drag a little.
// - The charge is the band's energy as a share of a full band's (full: snapFrom of the most turns that it takes).
// - A prop that is off or at standby is wound: a share of a full band each second (the hamster's rate; faster on the ground), past full to `over` when the prop is off.
// The step takes each prop's pull as a force along the nose at its joint (word 19 of a step's input: one pull for every prop, which holds while the plane has one prop).
// The keeper (proc/keeper.js) holds the lever, the off switch and the band's turns, and it works the pull out for each step from the plane's speed along its nose in the summary
// that the step may read. So a replay takes the same pull at the same steps.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.motor = (function () {
  'use strict';
  const PHYS = FBF.PHYS, MO = PHYS.motor, HP = PHYS.hamster, pr = MO.prop, RHO = PHYS.air.rho, X = 2 - Math.SQRT2; // X: the advance ratio of a matched prop's design point, as a share of J0
  const HOLD = 1.1; // build 205: with one prop idle the others can pull this many times the pull of level flight. Claude's number
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const strandsOf = (o) => Math.max(1, Math.min(o.bands, o.strands || 1));
  const maxTurns = (o) => { const s = strandsOf(o); return Math.round(MO.turns * (1 + MO.windStep * (o.winds || 0)) * (o.bands / s) / Math.sqrt(s)); }; // a longer strand takes more turns, a thicker motor fewer
  const q1 = (o) => o.bands * MO.energy * MO.bandMass * (1 + MO.windStep * (o.winds || 0)) / (1.5 * Math.PI * maxTurns(o));
  function torque(o, turns) { const x = clamp(turns / maxTurns(o), 0, 1.2); return q1(o) * x * (1 + 1.5 * Math.pow(x, 4)); } // N m: it rises with the turns, steeply near full winds, as twisted rubber does
  function energy(o, turns) { const x = clamp(turns / maxTurns(o), 0, 1.2); return 2 * Math.PI * maxTurns(o) * q1(o) * (x * x / 2 + 1.5 * Math.pow(x, 6) / 6); } // J stored at these turns
  function designTorque(o) { // the band's torque where half of a full band's energy is left: the prop is matched to it
    const nmax = maxTurns(o), E0 = energy(o, MO.snapFrom * nmax); let lo = 0, hi = MO.snapFrom;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (energy(o, mid * nmax) < E0 / 2) lo = mid; else hi = mid; }
    return torque(o, (lo + hi) / 2 * nmax);
  }
  function matchedD(o, V) { const J = X * pr.J0, CQ = pr.CQ0 * (1 - (1 - pr.CQz) * X * X); return Math.cbrt(designTorque(o) * J * J / (CQ * RHO * V * V)); } // m: the prop's diameter that takes the design torque at the plane's glide speed
  function matchedPull(o, V) { const J = X * pr.J0, D = matchedD(o, V), n = V / (J * D); return pr.CT0 * (1 - J / pr.J0) * RHO * n * n * Math.pow(D, 4); } // N: what a matched prop pulls at its full speed, at the speed V
  function propDrag(n, V, D) { const J = V / Math.max(n * D, 1e-9); return pr.CQ0 * Math.max(0.05, 1 - (1 - pr.CQz) * (J / pr.J0) * (J / pr.J0)) * RHO * n * n * Math.pow(D, 5); } // N m that a two-blade prop takes to turn at n rev/s, at the speed V
  function propSpeed(Q, V, D) { let lo = 0, hi = 2000; if (propDrag(hi, V, D) - Q < 0) return hi; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (propDrag(mid, V, D) - Q > 0) hi = mid; else lo = mid; } return (lo + hi) / 2; } // rev/s where the prop's drag torque meets the torque Q at the speed V
  function needOf(q, n) { // build 205: the pull (N) that each of n props must have at full power, on a plane whose level flight is q (its speed V, its pull in all), at that speed: liftOff times its share, and with one prop
    // idle to be wound the others hold the plane level (build 82), with 10% to spare
    return Math.max(MO.liftOff * q.pull / n, n > 1 ? HOLD * q.pull / (n - 1) : 0);
  }
  function margs(B, St, Air, gl) { // build 209: a plane's motor numbers (make's o). gl: the whole plane's glide (its speed V, its path gam). A plane of forms has a level flight for each count of engines with its cabin (at: proc/air.js's
    // cruise), and with it what each engine must pull (needs), and the speed that its props are matched to. Builds 205 to 208 matched every prop to the whole plane's glide with flat strips. On build 209's plane that glide is near the
    // stall, at 3.2 m/s, and a prop matched to it pulls little at the 4 m/s of the plane with two engines
    const o = { bands: B.bands, winds: 0, blades: B.blades, m: St.mass, V: gl.V, ld: -1 / Math.tan(gl.gam), props: Math.max(1, FBF.grown.props(St, null).length) }; if (!(St.forms > 1)) return o;
    o.at = []; for (let f = 0; f < St.forms; f += 2) o.at.push(FBF.air.cruise(Air, St, f)); o.needs = o.at.map((q, e) => needOf(q, e + 1)); return count(o, 1);
  }
  function count(o, n) { if (!o.at) return o; const e = Math.max(1, Math.min(o.at.length, n)) - 1; return Object.assign({}, o, { V: o.at[e].V, need: o.needs[e] }); } // build 209: the motor numbers o for a plane with n engines
  function make(o) { // a plane's motor, one for each prop. o: bands (a prop), winds, blades, m (the whole plane's mass, kg), V and ld (its glide's speed and its glide ratio), props; need (build 205: the pull that a prop must have at full power, for the plane as it stands; none: from the whole plane's glide)
    const Dg = o.m * PHYS.g / Math.max(o.ld, 1), props = Math.max(1, o.props || 1), need = o.need || Math.max(MO.liftOff * Dg / props, props > 1 ? MO.oneDown * Dg / (props - 1) : 0); // the pull that a prop must have at full power
    const wants = Math.max(1, Math.ceil(need / Math.max(matchedPull({ bands: 1, winds: o.winds || 0, strands: 1 }, o.V), 1e-9) - 1e-9));
    const M = { bands: o.bands, winds: o.winds || 0, strands: Math.min(o.bands, wants), wants: wants, blades: o.blades || 2, need: need };
    M.maxTurns = maxTurns(M); M.D = matchedD(M, o.V); M.nMax = o.V / (X * pr.J0 * M.D); M.full = MO.snapFrom * M.maxTurns; M.Ef = energy(M, M.full); M.over = turnsAt(M, HP.over);
    return M; // maxTurns: the most turns; D: the prop's diameter (m); nMax: the governor's full speed (rev/s); full: the turns of a full band; Ef: its energy (J); over: the turns of a band wound to hamster.over
  }
  function charge(M, turns) { return energy(M, turns) / M.Ef; } // the band's energy as a share of a full band's
  function turnsAt(M, c) { let lo = 0, hi = 1.2 * M.maxTurns; const E = c * (M.Ef || energy(M, MO.snapFrom * M.maxTurns)); for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (energy(M, mid) < E) lo = mid; else hi = mid; } return hi; } // the turns that hold the charge c
  function run(M, lever, off, turns, Vax, out) { // a prop in a step. lever: 0 standby to 1 full; off: the brake holds the prop; turns: its band's; Vax: the plane's speed along its nose (m/s).
    // out.T: its pull (N; a still prop drags, so less than none), out.nb: the turns that its band spends a second, out.n: its speed (rev/s), out.can: its pull at full lever now
    const D = M.D, bl = M.blades, V = Math.max(0, Vax); out.T = 0; out.nb = 0; out.n = 0; out.can = 0;
    if (off) { out.T = -0.5 * RHO * V * V * pr.stopDrag * Math.max(1, bl) * D * D; return out; }
    if (!(turns > 0)) return out;
    const Q = torque(M, turns), n0 = V / (pr.J0 * D), nTop = M.nMax, c1 = pr.CT0 * RHO * Math.pow(D, 4) * bl / 2; // n0: the speed at which the prop pulls nothing; c1: the pull for each (rev/s) squared
    const nIdle = 0.5 * (n0 + Math.sqrt(n0 * n0 + 4 * MO.idlePull * nTop * Math.max(0, nTop - n0))), nDir = propSpeed(Q * 2 / bl, V, D), nSet = nIdle + clamp(lever, 0, 1) * (nTop - nIdle); // standby, the band straight through, and the governor's set speed
    if (nTop <= n0 || nDir < nIdle) return out; // too fast to pull, or the band too weak for standby: the prop stops and drags nothing
    const nFull = Math.min(nTop, nDir); out.can = nFull > n0 ? c1 * (nFull * nFull - nFull * n0) : 0;
    let n, nb; if (nDir > nSet) { n = nSet; nb = n * (propDrag(n, V, D) * bl / 2) / Q; } else { n = nDir; nb = n; } // the governor holds the set speed and gears the band down; or the band cannot reach it
    out.n = n; out.nb = nb; out.T = n > n0 ? c1 * (n * n - n * n0) : 0; // CT = CT0 (1 - J / J0)
    return out;
  }
  function wind(M, turns, dt, ground, off) { // the hamster's wind on a prop that is off or at standby, in dt s: his share of a full band each second, faster on the ground. Past full, to
    // hamster.over, only on a prop that is off, at overRate of his pace. Returns the band's turns after it
    const cap = off ? M.over : M.full; if (turns >= cap) return turns;
    const share = (ground ? HP.ground : HP.rate) * (turns >= M.full ? HP.overRate : 1); // (build 94 stepped the turns by his power over the band's torque. A band with no turns has no torque, so the new code steps the energy)
    return Math.min(cap, turnsAt(M, charge(M, turns) + share * dt));
  }
  function leverFor(M, pull, turns, Vax) { // the lever at which a prop pulls this much at the speed Vax (0 to 1; 1 when it cannot)
    const out = {}; let lo = 0, hi = 1; if (run(M, 1, 0, turns, Vax, out).T <= pull) return 1; if (run(M, 0, 0, turns, Vax, out).T >= pull) return 0;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (run(M, mid, 0, turns, Vax, out).T < pull) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function carry(o, q, n) { // build 204 (Tony, 2026-12-22, 08:22: "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one."): the least bands, over the whole
    // plane, with which a plane on n engines flies on without end while the hamster winds one of them and the others hold it level. It is build 82's rule (build 94's bandsNeeded): at half
    // charge, where he takes a prop, the engines that run can pull level flight's drag, and he winds what all of them spend with a margin (keepUp). o: the whole plane's motor numbers, as make's. q: that plane's level flight: its speed V (m/s) and its pull in all (N) (build 205: proc/air.js's cruise; build 204 took the weight over the whole plane's glide ratio, a quarter too little for two engines with the cabin)
    const act = Math.max(1, n - 1), T = q.pull / act, V = q.V, need = needOf(q, n), out = {};
    const ok = (b) => { const M = make(Object.assign({}, o, { bands: b / n, need: need, V: V })), t = turnsAt(M, HP.windAt); if (run(M, 1, false, t, V, out).T < T) return false; run(M, leverFor(M, T, t, V), false, t, V, out); return HP.rate >= HP.keepUp * act * 60 * (charge(M, t) - charge(M, t - out.nb / 60)); };
    let lo = 0, hi = n; while (!ok(hi) && hi < 1e6) { lo = hi; hi *= 2; } while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ok(mid)) hi = mid; else lo = mid; } return hi;
  }
  return { make: make, margs: margs, count: count, needOf: needOf, carry: carry, torque: torque, energy: energy, charge: charge, turnsAt: turnsAt, run: run, wind: wind, leverFor: leverFor, propDrag: propDrag, propSpeed: propSpeed, matchedPull: matchedPull };
})();
