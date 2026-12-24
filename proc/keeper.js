// The stand-in for the game logic in M1's world (Tony's calls at build 103): the plane waits at home in front of the tree's fork, held
// still (no gravity while it waits), and each touch acts by the phase: at home it throws the next of the three throws in turn (barely,
// solid, fast), aimed so that it reaches the arms at home's height; in flight it does nothing; once the plane has stopped (slower than
// the stop speed for the stop time) or the catch holds it, it brings the plane home, whole again. The catch (Tony's call A at build 119):
// from the throw until home, the first slot whose move reaches the ground holds the plane where it is, so the ground adds no break to the
// tree's (the tail and the fall did). Build 131 (Tony's call A, 2026-12-11): with a glide in the world's numbers (Wn.glide, proc/air.js's start), a fourth touch starts a glide:
// the plane set at its trim high over home, with gravity and the air, until the catch holds it. After a glide, home offers the glide again (Tony's call A at build 132: the three throws come once).
// Build 135 (Tony at build 132): the glide is a cruise. It starts so high (Wd.W.cruise) that no ground is in reach, and the Home button (an input of kind 4) brings the plane home from any flight. The logic of step s reads the summary of step s - lag,
// as every trim and helper will, so the lag and the replay get a real test. A kick (the accept test's pulses) still kicks the left wing tip.
// Build 132 (spec 9.3): the flaps' control. While the air acts, a finger's pull on a surface is that surface's angle from its trim (flat, until the trims), and each angle moves toward it
// at FLAP.rate. A wing side with no finger takes the other side's pull mirrored (Tony's call 1A at build 131), so one finger rolls the plane. A released surface goes back to its trim.
// Build 150 (spec 5.4): a leave. An input of kind 6 goes to the step as the number of what leaves, plus 1 (P[2]). The page sends it for a thing that left the screen.
// Build 141 (spec 9.3): the double tap's cut. While the air acts, a cut input (kind 5) goes to the step as its plane's place along the design's span (P[38] 1, P[39] the place): the step snaps the plane's sticks that cross it.
// Build 156: with the growth on (Wn.grow: proc/main.js's setGrow), a cruise starts at the start plane's own trim, and while the air acts each prop pulls with a steady force (P[19]; Tony's B at build 155).
// Build 161 (spec 9.4): the auto trim. Each surface has a trim angle, its angle with no finger on it (K[20..23]): home's plane's from the plant (Wn.grow.trim) at a cruise's start, and in
// flight the angles that the page solves for the plane as it stands (proc/trim.js), which come as inputs of kind 9. A finger's pull adds to the trim, within the flaps' limit.
// Build 162 (spec 9.4; Tony's call A at build 161: "straighter is better"): the trim also reads the flight. In a cruise of the game the wing's strips lean against the bank that the summary of
// step s - lag shows (FBF.LEVEL.lean), and the lean that stays walks (FBF.LEVEL.walk) until the wings are level. While a finger holds the wing, the lean waits (build 94's rule: a tab in the
// pilot's hands waits). The lean reads the summaries alone, so a replay takes the same lean at the same steps. A test's glide (no growth) has none.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.keeper = (function () {
  'use strict';
  const T = FBF.TIME, P_ = FBF.PHYS;
  // K: 0 the phase (0 home, 1 thrown, 2 stopped), 1 the next throw (0 barely, 1 solid, 2 fast, 3 the glide, 4 the accept test's splat: build 179), 2 the game time slower than the stop speed (s),
  // 3 the step of the throw, 4 the step it stopped, 5 the newest summary read, 6 the breaks when it stopped (the broken glued ends, plus 4096 for each snapped stick), 7 the peeled paper edges then,
  // 8 the paper squares with a peeled edge then, 9 the glued ends that let go in pull then, 10 1 when the catch held it (before the ground),
  // 11-14 each surface's angle as the steps take it (rad; 0 the wing's left half, 1 its right half, 2 the tail, 3 the fins; a wing's or the tail's trailing edge down is positive,
  // a fin's toward -x), 15-18 the finger's pull on each (rad), 19 the surfaces a finger holds (bits), 20-23 (build 161) each surface's trim angle (rad): its angle with no finger on it,
  // 24 (build 162) the wing's lean against the bank (rad: the right strips take it, and the left strips its opposite), 25 the part of it that walked, 26 the bank that the newest summary read
  // shows (rad, the right wing down positive, times the cosine of the pitch), 27 1 while the lean acts (a cruise of the game)
  const L = FBF.LAYOUT;
  const FL = FBF.FLAP, LV = FBF.LEVEL, D2R = Math.PI / 180;
  // 42-50 (build 213): the float (carry): 42 its state (0 none, 1 it carries the plane, 2 the throttle lets the plane go, 3 it sets the plane down), 43 its share of the weight (0 to 1), 44-46 where it carries the design's own origin (m, in the world), 47-50 the turn that it brings the plane to (a quaternion)
  // 51-66 (build 214): the crane's string (web): 51 1 while it holds the plane, 52-54 its tip (m, in the world), 55 and 56 where the tip goes to, 57 its pull at a length that stays (N), 58 how the pull grows with the speed at which it gets longer (N s/m), 59 its most pull (N; 0: it holds nothing), 60-62 the middle of its place on the plane, 63-65 the middle of its strands (m, in the design), 66 1 over the sum of their shares
  function make() { return new Float64Array(67); } // (build 166: 36 the bank that the trim holds; build 167: 37 the trim's differential of the props' pull; build 200: 38 the super wind's wait, 39 1 while it winds; build 205: 40 the split between the halves of the wing that stands, 41 the split as it acts: bays, FBF.FLAP.split)
  function flaps(K, c, live) { // one step of the flaps' control: the step's control inputs (proc/inputs.js's c), then each surface's angle a step nearer its target
    if (c) for (let i = 0; i < 4; i++) if (c[8] & (1 << i)) { const held = c[4 + i] > 0.5; K[15 + i] = held ? Math.max(-FL.limit * D2R, Math.min(FL.limit * D2R, c[i])) : 0; K[19] = held ? K[19] | (1 << i) : K[19] & ~(1 << i); }
    if (c && c[17]) for (let i = 0; i < 4; i++) if (c[17] & (1 << i)) K[20 + i] = Math.max(-FL.limit * D2R, Math.min(FL.limit * D2R, c[20 + i])); // build 161: the auto trim's angles for the plane as it stands (inputs of kind 9)
    if (c && (c[17] & 32)) K[37] = Math.max(-1, Math.min(1, c[27])); // build 167: the trim's differential of the props' pull (proc/grown.js's share: d > 0 lowers the right props), which the step takes as word 40
    if (c && (c[17] & 16)) K[36] = Math.max(-FL.limit * D2R, Math.min(FL.limit * D2R, c[26])); // build 166: the bank at which that plane flies straight with no slip (the trim's own; a lopsided plane's is a few degrees). The lean holds this bank, where it held level wings
    if (c && (c[17] & 64)) K[40] = c[37]; { const sm = FL.split / T.rate, sd = K[40] - K[41]; K[41] += sd > sm ? sm : sd < -sm ? -sm : sd; } // build 205: the split between the wing's halves, which moves to the plane as it stands
    if (!live) { K[40] = 0; K[41] = 0; K[15] = 0; K[16] = 0; K[17] = 0; K[18] = 0; K[19] = 0; K[20] = 0; K[21] = 0; K[22] = 0; K[23] = 0; K[36] = 0; K[37] = 0; } // a pull and a trim count only while the air acts
    const h = K[19], dm = FL.rate * D2R / T.rate, lim = FL.limit * D2R;
    if (!live || K[27] !== 1) { K[24] = 0; K[25] = 0; } // build 162: the wing's lean against the bank, in a cruise of the game
    else if ((h & 3) === 0) { const bd = LV.band * D2R, off = K[26] - K[36], sp = Math.max(0, Math.min(1, K[34] / LV.air)); K[25] = Math.max(-lim, Math.min(lim, K[25] + (LV.walk * Math.max(-bd, Math.min(bd, off)) * sp * sp - (sp < 0.5 ? K[25] : 0)) / T.rate)); K[24] = Math.max(-lim, Math.min(lim, LV.lean * off + K[25])); } // (off: the bank past the bank that the trim holds, build 166) // (while a finger holds the wing, the lean waits as it stands)
    for (let i = 0; i < 4; i++) {
      const o = i ^ 1, pl = (h >> i) & 1 ? K[15 + i] : i < 2 && (h >> o) & 1 ? -K[15 + o] : 0, t = Math.max(-lim, Math.min(lim, K[20 + i] + pl + (i === 0 ? -K[24] : i === 1 ? K[24] : 0))), d = t - K[11 + i]; // a wing side with no finger mirrors the other side's pull. The pull adds to the trim (build 161)
      K[11 + i] += d > dm ? dm : d < -dm ? -dm : d;
    }
  }
  const EO = { T: 0, nb: 0, n: 0, can: 0 };
  function engine(K, M, c, ground) { // build 164: the engine in a step (proc/motor.js; spec 9.2). K[28] the lever that the player set (0 standby to 1 full), K[29] 1 when the prop is off, K[30] the
    // band's turns, K[31] the lever as it acts (a brake loosens slowly and sets fast: build 94's lever), K[32] the prop's pull in this step (N), K[33] its speed (rev/s), K[34] the plane's
    // speed along its nose as the step reads it (m/s), K[35] 1 while an engine acts. c: the step's controls (c[18]: a new lever in c[24], a new off switch in c[25]). The band spends its
    // turns as the prop takes them, and the hamster's wind adds to a prop that is off or at standby. Build 200 (Tony, 2026-12-18, 15:17: "A super wind button that gives 20% charge a
    // second every 60 seconds", and 15:22: "No it goes to 200%"): K[38] the super wind's wait (s of game time; 0 when it is ready), K[39] 1 while it winds. A press (c[28]) while it is ready
    // and the band is short of its top (M.over: 200%, as the hamster winds a prop that is off) winds the band at SW.rate of a full band a second, whatever the lever, up to that top; the wait
    // starts at the press. A cruise starts with it ready (the start's K.fill)
    const h = 1 / T.rate, LV = P_.motor.lever, SW = P_.motor.superWind;
    if (c !== null) { if (c[18] & 1) K[28] = Math.max(0, Math.min(1, c[24])); if (c[18] & 2) K[29] = c[25] > 0 ? 1 : 0; }
    K[38] = K[38] - h < 0.5 * h ? 0 : K[38] - h; if (c !== null && c[28] > 0 && K[38] === 0 && K[39] !== 1 && K[30] < M.over) { K[39] = 1; K[38] = SW.every; } // the super wind: a press while it is ready (its wait counts down by the steps, and the last half step's rounding ends it)
    const d = K[28] - K[31]; K[31] += d > 0 ? Math.min(d, LV.open * h) : Math.max(d, -LV.hold * h);
    FBF.motor.run(M, K[31], K[29] === 1, K[30], K[34], EO);
    K[30] = Math.max(0, K[30] - EO.nb * h);
    if (winds(K, M)) K[30] = FBF.motor.wind(M, K[30], h, ground, K[29] === 1);
    if (K[39] === 1) { const cw = FBF.motor.charge(M, K[30]) + SW.rate * h; if (cw >= P_.hamster.over) { K[30] = Math.max(K[30], M.over); K[39] = 0; } else K[30] = FBF.motor.turnsAt(M, cw); } // the super wind's share of this step, up to the band's top
    K[32] = EO.T; K[33] = EO.n;
  }
  const FT = P_.float;
  function carry(K, c, P, live) { // build 213: the float in a step (spec 9.6; particle/frame.wgsl's airL does its work). The page sends its goal and its begin and end as inputs of kind 16 (proc/float.js), so a replay holds them. Its share of the weight comes and goes evenly. When the throttle
    // passes its center (Tony: "engines below takeoff threshold"), it lets the plane go at once, and the plane may roll: a share below 0 tells the step to hold it no more along the ground
    if (!live) { K[42] = 0; K[43] = 0; }
    else {
      if (c && (c[40] & 7) === 7) { K[44] = c[41]; K[45] = c[42]; K[46] = c[43]; const h = 0.5 * c[44], p = 0.5 * c[45], r = 0.5 * c[46], sh = Math.sin(h), ch = Math.cos(h), sp = Math.sin(p), cp = Math.cos(p), sr = Math.sin(r), cr = Math.cos(r); // the heading about the world's up, then the pitch about the span, then the roll about the nose
        K[47] = ch * sp * cr - sh * cp * sr; K[48] = ch * cp * sr + sh * sp * cr; K[49] = ch * sp * sr + sh * cp * cr; K[50] = ch * cp * cr - sh * sp * sr; }
      if (c && (c[40] & 8)) K[42] = c[47] > 0 ? 1 : K[42] === 1 ? 3 : K[42];
      if (K[42] === 1 && K[29] !== 1 && K[28] > FT.lever) K[42] = 2;
      const d = 1 / T.rate; K[43] = K[42] === 1 ? Math.min(1, K[43] + d / FT.on) : Math.max(0, K[43] - d / (K[42] === 2 ? FT.go : FT.off)); if (K[42] !== 1 && K[43] < 1e-9) { K[42] = 0; K[43] = 0; }
    }
    const f = K[43], s = f * f * (3 - 2 * f); if (!(s > 0)) { P.fill(0, 44, 56); return; }
    for (let i = 0; i < 3; i++) P[44 + i] = K[44 + i]; P[47] = K[42] === 2 ? -s : s; for (let i = 0; i < 4; i++) P[48 + i] = K[47 + i]; P[52] = FT.speed; P[53] = FT.turn; P[54] = FT.near; P[55] = FT.grip; P[19] *= 1 - s; // (the props pull a plane that floats no more than their share of it: under its center the throttle moves no plane)
  }
  const CN = P_.crane;
  function web(K, c, P, live, pk) { // build 214: the crane's string in a step (spec 9.6; particle/frame.wgsl's webJ does its work). The page sends its numbers as inputs of kind 17 (proc/crane.js), so a replay holds them. The tip goes to its place a step at a time, at the crane's own speed. The throttle past its center lets the
    // plane go at once. While the plane hangs on the string, the props do not pull it
    if (c && (c[48] & 128) && pk && live) pk.sticks += c[63]; // the spider packed the crane before the plane flew off: its sticks join the inventory (Tony, 2026-12-23, 19:13)
    if (!live) { K[51] = 0; K[59] = 0; }
    else if (c && c[48]) { const w = c[48]; if (w & 1) { K[55] = c[49]; K[56] = c[50]; } if (w & 2) { K[54] = c[51]; if (c[52] > 0) { K[52] = K[55]; K[53] = K[56]; } } if (w & 4) { K[57] = c[53]; K[58] = c[54]; } if (w & 8) { K[59] = c[55]; K[66] = c[56]; } if (w & 16) { K[60] = c[57]; K[61] = c[58]; } if (w & 32) { K[62] = c[59]; K[63] = c[60]; } if (w & 64) { K[64] = c[61]; K[65] = c[62]; } }
    if (K[29] !== 1 && K[28] > FT.lever) K[59] = 0;
    { const dx = K[55] - K[52], dy = K[56] - K[53], l = Math.hypot(dx, dy), m = CN.sweep / T.rate, f = l > m ? m / l : 1; K[52] += dx * f; K[53] += dy * f; }
    K[51] = K[59] > 0 ? 1 : 0; if (K[51] === 0) { P.fill(0, 56, 72); return; }
    P[56] = K[52]; P[57] = K[53]; P[58] = K[54]; P[59] = K[57]; P[60] = K[60]; P[61] = K[61]; P[62] = K[62]; P[63] = K[58]; P[64] = K[63]; P[65] = K[64]; P[66] = K[65]; P[67] = K[66]; P[68] = K[59]; P[69] = 1 / (CN.r * CN.r); P[70] = 0; P[71] = 0; P[19] = 0;
  }
  function motorOf(Wn) { const pk = Wn.pk, n = Math.max(1, pk.eng); return FBF.motor.make(Object.assign({}, FBF.motor.count(Wn.grow.margs, n), { bands: pk.bands / n })); } // build 203: each engine's motor, on its share of the pool. Build 205: with the pull that a plane with so many engines needs from each (needs: proc/motor.js's needOf)
  function pool(K, Wn, c) { // build 203 (Tony, 2026-12-18, 19:56: "Bands are distributed evenly between engines alternating sides and recalculated on new engine or engine lost or bands gained.
    // losing the charge energy of the lost engine. Band pickups arrive with full energy and 10% of total capacity per pickup"): the plane's bands are a pool, split evenly between the engines
    // that pull. All engines take one lever, so they hold one charge (K[30]: each engine's turns; the odd band's side waits for the engine step's band for each engine). A new engine splits the
    // pool again, and the charge stays; a lost engine takes its share of the charge with it, and its bands stay in the pool; a band pickup's bands join wound, with 10% of the pool's capacity
    // more, up to full (proc/pickups.js's gain). The motor follows the share of each engine (a band's energy grows with its count, so the charge is the pool's too)
    // Build 205: the plane does not feel a motor change: the lever moves to where the new motor pulls as the old one did (at standby and at full it stays), and a new engine shares the pull of the engines before it
    const pk = Wn.pk, G = Wn.grow; if (!G || !G.margs) return; let share = -1, part = 1; // part: each engine's pull after, as a share of its pull before
    if (c[34] > 0 && c[34] - 1 !== pk.eng) { const n = c[34] - 1; share = FBF.motor.charge(G.motor, K[30]); if (n < pk.eng) share *= n / pk.eng; else part = Math.max(1, pk.eng) / n; pk.eng = n; }
    if (c[34] > 0 && c[39] > pk.bands) { const k = c[39] - pk.bands; if (share < 0) share = FBF.motor.charge(G.motor, K[30]); share = FBF.pickups.gain(share, pk.bands, k); pk.bands += k; } // build 206: with the part limits off, the bands that endless flight takes at this count of engines. They join as a pickup's do
    for (let i = 0; i < c[29]; i++) { const cell = c[30 + i]; if (!FBF.pickups.take(pk, cell)) continue; const k = FBF.pickups.size(Wn.Wd.valley, cell), what = FBF.pickups.kind(Wn.Wd.valley, cell); if (what === 1) { pk.sticks += k; continue; } if (what === 2) { pk.paper += k; continue; } if (share < 0) share = FBF.motor.charge(G.motor, K[30]); share = FBF.pickups.gain(share, pk.bands, k); pk.bands += k; } // build 204: sticks and paper go into the inventory
    if (share >= 0) { const M0 = G.motor, t0 = K[30], M = motorOf(Wn), t = FBF.motor.turnsAt(M, share), V = K[34]; G.motor = M; K[30] = t;
      for (const i of [28, 31]) if (K[i] > 0 && K[i] < 1) { const T0 = FBF.motor.run(M0, K[i], false, t0, V, EO).T; if (T0 > 1e-4) K[i] = FBF.motor.leverFor(M, T0 * part, t, V); } }
  }
  function home(K, P, Wn) { P[8] = 0; P[9] = 0; P[10] = 0; P[11] = 3; K[0] = 0; K[1] = Wn.glide ? Math.min(3, K[1] + 1) : (K[1] + 1) % 3; K.fill(0, 11); } // the way home, and the next flight
  function step(K, s, P, ring, touches, Wn, ctl) { // the logic for step s (s >= 1): the step's pull (P[4..6]), its input (P[8..11]: a throw or the way home) from the touches at s, and its flaps from the controls at s (ctl)
    const q = Math.max(0, s - T.lag), f = ring.f, gv = Wn && K[1] === 3 ? (Wn.grow ? Wn.grow.glide : Wn.glide) : null, rests = !!(gv && gv.valley); // build 200: a cruise in the valley rests
    // on its ground as a part of the flight (Tony's A, 2026-12-18, 15:56: "A(with reset)"): its stop does not end it. The air, the engine and the spider go on, and Home (or the restart button) ends it
    if (K[0] === 1 && q > K[3] && q > K[5] && FBF.ring.has(ring, q)) { // in flight: is it slower than the stop speed, and for how long (game time, from each slot's time)
      const o = FBF.ring.at(ring, q), v = Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]), held = (ring.u[o + 14] & L.flag.hold) !== 0;
      K[2] = v < P_.course.stopSpeed ? K[2] + f[o + 12] : 0; K[5] = q;
      if (held || (!rests && K[2] >= P_.course.stopTime - 1e-9)) { K[0] = 2; K[4] = s; K[6] = f[o + 15]; K[7] = f[o + 16]; K[8] = f[o + 17]; K[9] = f[o + 18]; K[10] = held ? 1 : 0; }
    }
    if (touches > 0 && Wn) {
      if (K[0] === 0) {
        if (K[1] === 3) { const g = Wn.grow ? Wn.grow.glide : Wn.glide; P[8] = g.v[0]; P[9] = g.v[1]; P[10] = g.v[2]; P[11] = 4; P[20] = g.q[0]; P[21] = g.q[1]; P[22] = g.q[2]; P[23] = g.q[3]; P[24] = g.c[0]; P[25] = g.c[1]; P[26] = g.c[2]; } // the glide: a set at the trim's pose and velocity
        else if (K[1] === 4) { const g = Wn.splat; P[8] = g.v[0]; P[9] = g.v[1]; P[10] = g.v[2]; P[11] = 4; P[20] = g.q[0]; P[21] = g.q[1]; P[22] = g.q[2]; P[23] = g.q[3]; P[24] = g.c[0]; P[25] = g.c[1]; P[26] = g.c[2]; } // build 179: the accept test's splat, a set at its pose and velocity (Wn.splat)
        else { const v = FBF.world.throwVelocity(Wn.Wd, Wn.Wd.speeds[K[1]]); P[8] = v[0]; P[9] = v[1]; P[10] = v[2]; P[11] = 2; }
        K[0] = 1; K[3] = s; K[2] = 0; K[5] = s; K[10] = 0; K.fill(0, 11); // a throw and a glide start with flat strips
        if (K[1] === 3 && Wn.pk) { FBF.pickups.clear(Wn.pk); FBF.pickups.hand(Wn.pk); if (Wn.grow && Wn.grow.margs) { Wn.pk.bands = Math.max(Wn.pk.bands, Wn.grow.bands0); Wn.pk.eng = Wn.grow.eng0; Wn.grow.motor = motorOf(Wn); } } // build 203: a cruise starts with every band pickup in its place, and with its pool on the start plane's engines: the bands that the last cruise ended with (Home keeps them, as it keeps the plane's last size), at least the start plane's. Build 204: and with the inventory that the last cruise ended with, at least a handful
        if (K[1] === 3 && Wn.grow && Wn.grow.motor) { const rd = !!Wn.grow.glide.road; K[28] = rd ? 0 : Wn.grow.lever0; K[31] = K[28]; K[30] = Wn.grow.motor.full; K[34] = rd ? 0 : Wn.grow.glide.trim.V; } // build 164: a cruise starts with a full band, and with the lever at which the prop holds the whole plane level. Build 202: a start on the road (at rest) starts at standby, and the player's throttle takes it off
        if (K[1] === 3 && !Wn.grow && Wn.glide.strips) { for (let i = 0; i < 4; i++) K[20 + i] = Wn.glide.strips[i]; K[40] = Wn.glide.split || 0; K[41] = K[40]; } // build 209: the accept test's glide of a plane of hulls holds its strips at its trim's own angles (proc/trim.js's glide)
        if (K[1] === 3 && Wn.grow && Wn.grow.trim) { for (let i = 0; i < 4; i++) K[20 + i] = Wn.grow.trim[i]; K[36] = Wn.grow.bank || 0; K[37] = Wn.grow.dif || 0; K[40] = Wn.grow.split || 0; K[41] = K[40]; } // build 161: a cruise starts with home's plane's trim, and the strips move there at their rate
      }
      else if (K[0] === 2) home(K, P, Wn); // home: whole again, its strips flat. With a glide in the world the three throws come once, and after a glide home offers the glide again (Tony's call A at build 132)
    }
    if (ctl && ctl[9] > 0 && Wn && K[0] !== 0) home(K, P, Wn); // the Home button (build 135): home from any flight. A cruise has no other end
    P[1] = Wn && K[0] === 1 && K[1] === 3 ? 1 : 0; // the air acts in the glide, from its start until it stops (the throws have none yet)
    K[26] = 0; K[27] = P[1] === 1 && Wn.grow ? 1 : 0; // build 162: the bank for the wing's lean, from the newest summary that this step may read (after the cruise's set)
    if (K[27] === 1 && q > K[3] && FBF.ring.has(ring, q)) { const o = FBF.ring.at(ring, q), qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23], sx = 2 * (qx * qz - qw * qy), up = 1 - 2 * (qx * qx + qy * qy); K[26] = Math.atan2(-sx, up) * Math.min(1, Math.hypot(sx, up)); } // (sx, up: how far the span's axis and the plane's own up point up. With the nose straight up or down the bank has no meaning, and both go to 0: the bank counts by the cosine of the pitch)
    flaps(K, ctl || null, P[1] === 1); const rib = FL.words(K, 11, P, 28, K[41]);
    const cut = ctl && ctl[10] > 0 && P[1] === 1; P[38] = cut ? 1 : 0; P[39] = cut ? ctl[11] : 0; // a cut, while the air acts: one a step (the last of the step's)
    P[2] = ctl && ctl[12] > 0 && K[0] !== 0 ? ctl[13] + 1 : 0; // a leave (build 150), in any flight: one a step (the last of the step's), as its number plus 1
    P[16] = 0; P[17] = 0; P[18] = 0; P[19] = 0; K[35] = P[1] === 1 && Wn.grow && Wn.grow.motor ? 1 : 0; // the wind: none yet. Word 19 (build 156): each prop's pull (N) while the air acts, with the growth on. Build 164: the engine's pull (the prop's motor, its lever and its band)
    if (K[35] === 1) { // the plane's speed along its nose, from the newest summary that this step may read (the band's spend and the prop's pull hang on it)
      let ground = false; // build 201: the hamster's wind near the ground (low)
      if (q > K[3] && FBF.ring.has(ring, q)) { const o = FBF.ring.at(ring, q), qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23]; K[34] = f[o + 4] * 2 * (qx * qy - qw * qz) + f[o + 5] * (1 - 2 * (qx * qx + qz * qz)) + f[o + 6] * 2 * (qy * qz + qw * qx); ground = low(Wn, ring, q); }
      if (ctl && Wn.pk) pool(K, Wn, ctl); // build 203: the pool's changes in this step (its engines, its pickups)
      engine(K, Wn.grow.motor, ctl || null, ground); P[19] = K[32];
    }
    if (ctl && Wn && Wn.pk && P[1] === 1) { FBF.pickups.spend(Wn.pk, ctl); if (ctl[38] > 0) Wn.pk.form = ctl[38] - 1; } // build 204: the part that the spider builds or takes off in this step, in the inventory. Build 205: and the form that she works toward
    carry(K, ctl || null, P, P[1] === 1 && !!Wn.grow); // build 213: the float, in a cruise of the game
    web(K, ctl || null, P, P[1] === 1 && !!Wn.grow, Wn ? Wn.pk : null); // build 214: the crane's string
    P[40] = K[35] === 1 ? K[37] : 0; P[41] = 0; P[42] = rib; P[43] = 0; // (build 205: 42 the rib at the wing's split) build 167: the trim's differential of the props' pull, while an engine acts
    P[3] = Wn && K[0] !== 0 && K[1] !== 4 && !(gv && gv.valley) ? 1 : 0; // the catch, on from the throw until home. Build 179: a splat has none, for its hit is the ground's. Build 199: a cruise in the valley has none
    // (Tony's call 2B at build 163: "the endless flight has a ground, and the plane crashes on it")
    P[4] = 0; P[5] = 0; P[6] = K[0] === 0 ? 0 : -P_.g; P[7] = ctl && ctl[15] > 0 && P[1] === 1 ? ctl[15] : 0; P[27] = ctl && ctl[16] > 0 && P[1] === 1 ? ctl[16] : 0; // word 27 (build 158): a take, the number of the part that comes off plus 1, while the air acts // held at home without gravity; gravity once thrown. Word 7 (builds 154 and 155): a join, the number of the part to build plus 1, while the air acts (a cruise: no part is built in a throw's crash)
  }
  const NAMES = ['barely', 'solid', 'fast', 'glide', 'splat'];
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many), deg = (d) => (d > 0 ? '+' : '') + d + '\u00b0';
  function breaks(m, pe, pq, pp) { const e = m % 4096, s = Math.floor(m / 4096); return plural(e, 'glued end', 'glued ends') + ' broken (' + pp + ' in pull), ' + plural(s, 'stick', 'sticks') + ' snapped, ' + plural(pe, 'paper edge', 'paper edges') + ' peeled on ' + plural(pq, 'square', 'squares'); } // a summary's breaks (the broken glued ends, plus 4096 for each snapped stick), its peeled paper edges, the squares with one, and the glued ends that let go in pull
  const shown = new Float64Array(16), cur = new Float64Array(16); let said = '', saidWn = null, saidG = null; // the line as last made, and the numbers it shows (the phase, the throw, the four counts, the catch, a glide's four angles in whole degrees, a cruise's speed and sink in tenths of a m/s): a frame makes the line again only when one changes
  const band = (v, was) => Math.abs(v * 10 - was) < 0.75 ? was : Math.round(v * 10); // tenths, held until the number moves three quarters of a tenth, so a number on a tenth's edge does not flicker
  function low(Wn, ring, q) { // build 201 (Tony, 2026-12-18, 16:03: "While the plane is under 1m the hamster winds at 10/s"): the plane's middle in step q's summary stands within the hamster's
    // groundH (1 m) of the ground under it, build 94's rule (its 0.25 m was "a little too low")
    if (!Wn || q < 1 || !FBF.ring.has(ring, q)) return false; const o = FBF.ring.at(ring, q), f = ring.f; return f[o + 3] - FBF.world.heightAt(Wn, f[o + 1], f[o + 2]) <= P_.hamster.groundH;
  }
  function winds(K, M) { return (K[29] === 1 || K[31] <= 1e-9) && K[30] < (K[29] === 1 ? M.over : M.full); } // build 201: the hamster winds the band (in a step of the engine): its prop off or at standby, and the band short of his top (full, or 200% on a prop that is off)
  function windsLow(K, Wn, ring, s) { const M = Wn && Wn.grow ? Wn.grow.motor : null; return !!M && K[35] === 1 && winds(K, M) && s - T.lag > K[3] && low(Wn, ring, s - T.lag); } // build 201: his fast wind, as step s took it, while an engine acts (the page's shaking wheel)
  function resting(K, Wn) { // build 200: a cruise in the valley at rest on its ground (slower than the stop speed for the stop time): its flight goes on, and the page offers the restart
    const g = Wn && K[1] === 3 ? (Wn.grow ? Wn.grow.glide : Wn.glide) : null; return K[0] === 1 && !!(g && g.valley) && K[2] >= P_.course.stopTime - 1e-9;
  }
  function picked(n) { return n > 0 ? ' ' + n + (n === 1 ? ' pickup' : ' pickups') + ' so far.' : ''; } // build 203
  function say(K, Wn, ring) { // the status line for the phase
    if (!Wn) return '';
    cur[0] = K[0]; cur[1] = K[1] | 0; cur[2] = 0; cur[3] = 0; cur[4] = 0; cur[5] = 0; cur[6] = K[10];
    if (K[0] === 1 && ring.newest >= 0) { const o = FBF.ring.at(ring, ring.newest); cur[2] = ring.f[o + 15]; cur[3] = ring.f[o + 16]; cur[4] = ring.f[o + 17]; cur[5] = ring.f[o + 18]; } // in flight: the newest summary's counts
    else if (K[0] === 2) { cur[2] = K[6]; cur[3] = K[7]; cur[4] = K[8]; cur[5] = K[9]; } // stopped: the counts at the stop
    for (let j = 0; j < 4; j++) cur[7 + j] = K[0] === 1 && K[1] === 3 ? Math.round(K[11 + j] / D2R) : 0;
    const mo = Wn.grow ? Wn.grow.motor : null; cur[11] = 0; cur[12] = 0; cur[13] = !resting(K, Wn) ? 0 : !mo ? 2 : winds(K, mo) ? 1 : K[30] >= (K[29] === 1 ? mo.over : mo.full) ? 3 : 2; // build 201: at rest on the valley's ground: 1 the hamster winds, 2 the lever is up, 3 the band at his top
    cur[15] = K[42]; // build 213: the float's state
    cur[14] = Wn.pk && K[0] === 1 && K[1] === 3 ? Wn.pk.n : 0; // build 203: the band pickups that the cruise took
    if (K[0] === 1 && K[1] === 3 && ring.newest >= 0) { const o = FBF.ring.at(ring, ring.newest), f = ring.f; cur[11] = band(Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]), shown[11]); cur[12] = band(-f[o + 6], shown[12]); } // a cruise: the newest summary's speed, and its sink
    let same = Wn === saidWn && (Wn.grow || null) === saidG; for (let j = 0; j < 16 && same; j++) same = cur[j] === shown[j];
    if (same) return said;
    shown.set(cur); saidWn = Wn; saidG = Wn.grow || null;
    const sp = Wn.Wd.speeds, i = K[1] | 0, n = Wn.glide ? 4 : 3, gl = Wn.grow ? Wn.grow.glide : Wn.glide;
    if (i === 3) said = K[0] === 0 && gl.road ? 'Touch to start: the ' + (Wn.grow ? Wn.grow.name + '\'s ' : '') + 'start plane at rest on the road, under the tree by the house. Push the throttle up to take off down the road. Tap a pickup within 60 m of the plane, or fly near it and it chases you. Bands join yours wound, and wind them 10%. Sticks and paper go to the spider. In the air, pull a trailing edge to bend it, or tap the plane twice to cut it there.' + (Wn.grow ? ' The spider builds the rest of the plane.' : '') : K[0] === 0 ? 'Touch to cruise: ' + (Wn.grow ? 'the ' + Wn.grow.name + '\'s start plane, on its ' + (Wn.grow.props === 1 ? 'prop' : Wn.grow.props + ' props') + ', ' : '') + (gl.valley ? 'from ' + Math.round(FBF.world.VAL.h0 * FBF.world.VAL.scale) + ' m over the valley\'s floor' : 'from ' + Wn.Wd.W.cruise + ' m') + ', at its trim, ' + Math.hypot(gl.v[0], gl.v[1], gl.v[2]).toFixed(1) + ' m/s' + (gl.valley ? ', down the valley.' : ', with no ground in reach.') + ' In the air, pull a trailing edge to bend it, or tap the plane twice to cut it there.' + (Wn.grow ? ' The spider builds the rest of the plane.' : '') :
      K[0] === 1 && cur[13] ? 'At rest on the ground. ' + (cur[15] === 1 ? 'The plane floats while the spider works. ' : cur[15] === 3 ? 'The plane comes down onto its legs. ' : cur[13] === 2 ? 'With the throttle at its center or under it, the spider repairs the plane here. ' : '') + (cur[13] === 1 ? 'The hamster winds the band, 10% a second. ' : cur[13] === 3 ? 'The band is wound. ' : 'At standby or off, the hamster winds the band, 10% a second. ') + 'Push the throttle up to take off, or press Restart in the options. ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.' + picked(cur[14]) :
      K[0] === 1 ? 'The cruise: ' + (cur[11] / 10).toFixed(1) + ' m/s, sink ' + (cur[12] / 10).toFixed(1) + ' m/s. Pull a trailing edge to bend it. Tap the plane twice to cut it there. Flaps (edge down +): wing ' + deg(cur[7]) + ' and ' + deg(cur[8]) + ', tail ' + deg(cur[9]) + ', fins ' + deg(cur[10]) + '. ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.' + picked(cur[14]) + ' The Home button brings it back.' :
      (K[10] ? 'Caught before the ground: ' : 'Stopped: ') + breaks(K[6], K[7], K[8], K[9]) + ' (red). Touch to bring it home.';
    else if (K[0] === 0) said = 'Touch to throw: ' + NAMES[i] + ', ' + sp[i] + ' m/s (throw ' + (i + 1) + ' of 3' + (n === 4 ? ', then the cruise).' : ', in turn).');
    else if (K[0] === 1) said = 'The ' + NAMES[i] + ' throw, ' + sp[i] + ' m/s: ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.';
    else said = (K[10] ? 'Caught before the ground: ' : 'Stopped: ') + breaks(K[6], K[7], K[8], K[9]) + ' (red). Touch to bring it home.';
    return said;
  }
  return { make: make, step: step, say: say, breaks: breaks, NAMES: NAMES, flaps: flaps, engine: engine, carry: carry, web: web, pool: pool, motorOf: motorOf, resting: resting, low: low, winds: winds, windsLow: windsLow };
})();
