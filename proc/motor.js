// The engine (build 164): a prop on a rubber motor with a governor, and the winding of its bands. Tony, 2026-12-15, asked if the game has engines yet: "The throttles are meant to
// control those, so it's a bit silly if we haven't."
// It is build 94's motor (port/b94/flight.js: motorFor, motorTorque, motorEnergy, propDrag, propSpeed, the motor's part of the step, and the hamster's wind), with the numbers of
// shared/phys.js's motor and hamster. Spec 9.2 and 10.1 hold Tony's rules:
// - A motor is strands side by side, each a chain of bands. A plane gets as many strands as it needs to pull liftOff times its glide's drag at full power. Bands past that add
//   length: a longer run, not more pull. Bands weigh nothing.
// - A governor holds the prop at the speed that the lever's thrust takes, between standby (a pull of idlePull of the full pull) and its full speed, and gears the band down, so the band
//   keeps what the prop does not take. When the band is too weak for the set speed it turns the prop straight through. A prop that is off stands still: its band keeps its turns,
//   and its blades drag a little.
// - The charge is the band's energy as a share of a full band's (full: snapFrom of the most turns that it takes).
// - A prop that is off or at standby is wound: a share of a full band each second (the hamster's rate; faster on the ground), past full to `over` when the prop is off.
// Build 216 (Tony, 2026-12-24, 00:37: "The individual throttles are explicit 100-0% thrust, tap off." and "Each engine gets a blade count with its charge. More blades burns charge slower for the same thrust and makes more peak thrust."):
// - The lever is the thrust: a share of the most that the engine pulls at the plane's speed with a full band (top), from standby (idlePull of it) to all of it. The governor finds the prop's speed for it.
// - The blades: every engine starts with BASE (two rotors that turn against each other, two blades each) and holds up to MOST (eight on each). The band gives power, and the thrust takes the least power
//   that the prop's disc allows (momentum theory: the thrust times the speed through the disc) plus what the blades lose (their drag, their tips and the swirl). Each blade past BASE thins that loss out: BASE / blades of it is left.
//   So more blades burn less for the same thrust. The governor holds each engine to the power that BASE blades take at their full speed, so more blades make more thrust of it at the peak.
// Build 358 (Tony, 2026-12-30, 07:34 UTC: "I was thinking to go up to golden eagle, not down. It feel feel fast. Like 50% for golden eagle."): the gear. A prop's pull falls with the speed, down to none at its ends, so a plane with little drag could not fly much faster on the same engine, though the engine has the
//   power for it. So the blades' pitch goes with the plane: M.g is how much faster than with paper the plane flies level on the same power (proc/trim.js's gear), 1 for a plane of paper. A prop at the gear g pulls at g times the speed with the same turns, and takes g times the torque for it. The engine's power at each share of its speed stays
//   what it was, so at a gear over 1 it pulls less at a stand and more at speed.
// The step takes each prop's pull as a force along the nose at its joint (word 19 of a step's input: one pull for every prop, which holds while the plane has one prop).
// The keeper (proc/keeper.js) holds the lever, the off switch and the band's turns, and it works the pull out for each step from the plane's speed along its nose in the summary
// that the step may read. So a replay takes the same pull at the same steps.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.motor = (function () {
  'use strict';
  const PHYS = FBF.PHYS, MO = PHYS.motor, HP = PHYS.hamster, pr = MO.prop, RHO = PHYS.air.rho, X = 2 - Math.SQRT2; // X: the advance ratio of a matched prop's design point, as a share of J0
  const BASE = 4, MOST = 16; // build 216: an engine's blades at its start and at the most (Tony, 2026-12-15, 20:20: "each prop has one pair of counter rotating blades (4 surfaces) these increase to 8(16)", and 2026-12-18, 19:56: "Prop pickups go up to 16, one full prop.")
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
  const gear = (M) => M.g || 1, ends = (M) => M.nMax * pr.J0 * M.D * gear(M); // build 343: the speed (m/s) at which a prop at the governor's full speed pulls no more. Its most thrust falls to there in a straight line (top)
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
    const M = { bands: o.bands, winds: o.winds || 0, strands: Math.min(o.bands, wants), wants: wants, need: need };
    M.maxTurns = maxTurns(M); M.D = matchedD(M, o.V); M.nMax = o.V / (X * pr.J0 * M.D); M.full = MO.snapFrom * M.maxTurns; M.Ef = energy(M, M.full); M.over = turnsAt(M, HP.over);
    return M; // maxTurns: the most turns; D: the prop's diameter (m); nMax: the governor's full speed (rev/s); full: the turns of a full band; Ef: its energy (J); over: the turns of a band wound to hamster.over
  }
  function charge(M, turns) { return energy(M, turns) / M.Ef; } // the band's energy as a share of a full band's
  function turnsAt(M, c) { let lo = 0, hi = 1.2 * M.maxTurns; const E = c * (M.Ef || energy(M, MO.snapFrom * M.maxTurns)); for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (energy(M, mid) < E) lo = mid; else hi = mid; } return hi; } // the turns that hold the charge c
  const PW = { P: 0, n: 0 };
  function power(T, V, D, b, g) { // build 216: the power (W) that a prop of b blades takes for the thrust T (N) at the speed V (m/s), into PW.P, and the speed (rev/s) at which BASE blades pull it, into PW.n. The disc's own least power is T (V / 2 + sqrt(V^2 / 4 + T / (2 rho A)))
    const c = pr.CT0 * RHO * Math.pow(D, 4), q = g || 1, n0 = V / (q * pr.J0 * D), n = 0.5 * (n0 + Math.sqrt(n0 * n0 + 4 * T / c)), least = T * (0.5 * V + Math.sqrt(0.25 * V * V + T / (0.5 * Math.PI * RHO * D * D)));
    PW.n = n; PW.P = least + Math.max(0, 2 * Math.PI * n * q * propDrag(n, V / q, D) - least) * BASE / b; return PW.P; } // (g: the gear)
  function top(M, V, b) { // build 216: the most thrust (N) of an engine with b blades and a full band at the speed V: that of BASE blades at the governor's full speed, or what more blades make of the same power
    const D = M.D, g = gear(M), n0 = V / (g * pr.J0 * D), nT = M.nMax; if (nT <= n0) return 0; const T4 = pr.CT0 * RHO * Math.pow(D, 4) * (nT * nT - nT * n0); if (!(b > BASE) && g === 1) return T4;
    const Pm = power(T4, V / g, D, BASE); let lo = T4 / g, hi = 3 * T4; for (let i = 0; i < 24; i++) { const mid = 0.5 * (lo + hi); if (power(mid, V, D, b, g) > Pm) hi = mid; else lo = mid; } return lo; } // (build 358: Pm is the power that the engine has at this share of its end speed)
  function run(M, lever, off, turns, Vax, out, blades) { // an engine in a step. lever: its thrust from 0 (standby) to 1 (all that it pulls at this speed with a full band); off: the brake holds the prop; turns: its band's; Vax: the plane's speed along its nose (m/s); blades: its count (BASE when none).
    // out.T: its pull (N; a still prop drags, so less than none), out.nb: the turns that its band spends a second, out.n: its speed (rev/s), out.can: the most that it pulls now, by its band, out.top: the most with a full band, out.P: the band's power (W)
    const D = M.D, b = blades || BASE, g = gear(M), V = Math.max(0, Vax); out.T = 0; out.nb = 0; out.n = 0; out.can = 0; out.top = 0; out.P = 0;
    if (off) { out.T = -0.5 * RHO * V * V * pr.stopDrag * 2 * D * D; return out; }
    const most = top(M, V, b); out.top = most; if (!(turns > 0) || !(most > 0)) return out;
    const Q = torque(M, turns), least = MO.idlePull * most, takes = (T) => { const P = power(T, V, D, b, g); return P / (2 * Math.PI * PW.n); }; // takes: the band's torque for a thrust, geared so that the band never unwinds faster than BASE blades would turn for it
    if (takes(least) > Q) return out; // the band is too weak for standby: the prop stops and drags nothing
    let can = most; if (takes(most) > Q) { let lo = least, hi = most; for (let i = 0; i < 24; i++) { const mid = 0.5 * (lo + hi); if (takes(mid) > Q) hi = mid; else lo = mid; } can = lo; }
    const T = Math.min(can, least + clamp(lever, 0, 1) * (most - least)); out.can = can; out.T = T; out.P = power(T, V, D, b, g); out.nb = out.P / (2 * Math.PI * Q);
    const n0 = V / (g * pr.J0 * D); out.n = 0.5 * (n0 + Math.sqrt(n0 * n0 + 4 * T / (pr.CT0 * RHO * Math.pow(D, 4) * b / BASE))); // more blades turn slower for the same thrust
    return out;
  }
  function wind(M, turns, dt, ground, off) { // the hamster's wind on a prop that is off or at standby, in dt s: his share of a full band each second, faster on the ground. Past full, to
    // hamster.over, only on a prop that is off, at overRate of his pace. Returns the band's turns after it
    const cap = off ? M.over : M.full; if (turns >= cap) return turns;
    const share = (ground ? HP.ground : HP.rate) * (turns >= M.full ? HP.overRate : 1); // (build 94 stepped the turns by his power over the band's torque. A band with no turns has no torque, so the new code steps the energy)
    return Math.min(cap, turnsAt(M, charge(M, turns) + share * dt));
  }
  function leverFor(M, pull, turns, Vax, blades) { // the lever at which an engine pulls this much at the speed Vax (0 to 1; 1 when it cannot)
    const out = {}; run(M, 1, 0, turns, Vax, out, blades); if (out.T <= pull) return 1; const least = MO.idlePull * out.top; return clamp((pull - least) / (out.top - least), 0, 1);
  }
  function carry(o, q, n) { // build 204 (Tony, 2026-12-22, 08:22: "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one."): the least bands, over the whole
    // plane, with which a plane on n engines flies on without end while the hamster winds one of them and the others hold it level. It is build 82's rule (build 94's bandsNeeded): at half
    // charge, where he takes a prop, the engines that run can pull level flight's drag, and he winds what all of them spend with a margin (keepUp). o: the whole plane's motor numbers, as make's. q: that plane's level flight: its speed V (m/s) and its pull in all (N) (build 205: proc/air.js's cruise; build 204 took the weight over the whole plane's glide ratio, a quarter too little for two engines with the cabin)
    const act = Math.max(1, n - 1), T = q.pull / act, V = q.V, need = needOf(q, n), out = {};
    const ok = (b) => { const M = make(Object.assign({}, o, { bands: b / n, need: need, V: V })), t = turnsAt(M, HP.windAt); if (run(M, 1, false, t, V, out).T < T) return false; run(M, leverFor(M, T, t, V), false, t, V, out); return HP.rate >= HP.keepUp * act * 60 * (charge(M, t) - charge(M, t - out.nb / 60)); };
    let lo = 0, hi = n; while (!ok(hi) && hi < 1e6) { lo = hi; hi *= 2; } while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ok(mid)) hi = mid; else lo = mid; } return hi;
  }
  return { X: X, BASE: BASE, MOST: MOST, power: power, top: top, make: make, margs: margs, count: count, needOf: needOf, carry: carry, torque: torque, energy: energy, charge: charge, turnsAt: turnsAt, run: run, wind: wind, leverFor: leverFor, ends: ends, propDrag: propDrag, propSpeed: propSpeed, matchedPull: matchedPull };
})();
