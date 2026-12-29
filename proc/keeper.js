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
// step s - lag shows, and the lean that stays walks until the wings are level. The lean reads the summaries alone, so a replay takes the same lean at the same steps. A test's glide (no growth) has none.
// Build 240: the tail's strips hold the nose too. Build 244 made both holds anew (flaps, nose; the numbers: FBF.LEVEL): the wing's lean takes from the trim how fast a strip rolls this plane and what a turn asks of its strips, and the tail's hold keeps an attack, near the trim's,
// and never stands the nose up for a path. A finger on the wing takes the lean's place, and what a turn asks for stays, so the bank stands where the finger leaves it while it holds. A finger on the tail asks for an attack.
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
  // 67-97 (build 215): the engines, one at each place along the span from left to right (proc/grown.js's places): 67 the places whose engine works, as bits (EM); then five numbers each, by place: 68-72 the lever that the player set (0 standby to 1 full: EL), 73-77 1 when that prop is off (EX), 78-82 its band's turns (ET), 83-87 the lever as it acts (EA),
  // 88-92 its pull in this step (N: EF), 93-97 1 while the hamster winds its band (EW). 28 to 33 are the plane's as a whole: 28 the big throttle, 29 1 when every prop is off, 30 to 33 the means of the turns, the levers that act, the pulls and the props' speeds
  // 98-117 (build 216): 98 the thrust that holds the plane as it stands level (N: TL, from the auto trim, an input of kind 9 with x 7), 99 what the big throttle learned on top of it from the climb that it gets (N: TD), 100 its target (N, all engines: TT), 101 the thrust that they give now (N: TH), 102 the engines whose thrust the player set
  // by hand, as bits (MA), 103 the engine that the manager holds at standby for the hamster, its place plus 1 (HE), 104 the engine that he winds in the air, its place plus 1 (GO), 105-109 each engine's blades (EB), 110-114 its band's power (W: EP), 115 the climb of the plane's height with its speed in it (m/s: VZ), 116 its weight (N: WG), 117 1 while it flies, over the hamster's groundH (AIR), 118 the most that all engines give at this speed with full bands (N: FU)
  // 142-146 and 150-160 (builds 240 and 244): the holds: 142 the trim's attack (AT), 143 how far the attack stands off its place (NO), 144 off the trim's (AO), 145 the tail's strips against it (NH), 146 the part of them that walked (NW), 150 the bank of the step before (RB), 151 how fast it moves (RR), 152, 153 and 155 how the plane answers its strips (ES, HG, SF: proc/trim.js's ease,
  // hang and stiff), 154 the sine of the pitch (SP), 156 the attack's place over the trim's (AC), 157 the part of it that a path too steep took away (CW), 158 how fast the attack moves (AR), 159 the attack of the step before (AB), 160 the strip that the lean gives for a rad of bank (GN). Angles in rad, speeds in rad/s. NONE in 150 and 159: no step before
  // 161 and 162 (build 244): the plane's breaks as the newest summary read counts them, and the step from which its flight is calm again (calm). 163 (build 247): the step that last read a touch
  const EVEN = 0.02; // build 215: levers this near to each other are even. Claude's number
  const LEARN = 4; // s: build 216: how fast the big throttle's target learns from the climb (build 94's autopilot: tauI)
  const NE = 5, EM = 67, EL = 68, EX = 73, ET = 78, EA = 83, EF = 88, EW = 93, TL = 98, TD = 99, TT = 100, TH = 101, MA = 102, HE = 103, GO = 104, EB = 105, EP = 110, VZ = 115, WG = 116, AIR = 117, FU = 118, AT = 142, NO = 143, AO = 144, NH = 145, NW = 146, RB = 150, RR = 151, ES = 152, HG = 153, SP = 154, SF = 155, AC = 156, CW = 157, AR = 158, AB = 159, GN = 160, QB = 161, QT = 162, QL = 163, NONE = 1e9;
  function make() { { const K = new Float64Array(168); K[SF] = 1; K[RB] = NONE; K[AB] = NONE; return K; } } // (build 166: 36 the bank that the trim holds; build 167: 37 the trim's differential of the props' pull; build 200: 38 the super wind's wait, 39 1 while it winds; build 205: 40 the split between the halves of the wing that stands, 41 the split as it acts: bays, FBF.FLAP.split)
  function turning(K) { // build 215 (Tony, 2026-12-23, 22:38: "Throttle to a side prop will turn the plane as desired by the player."): does a throttle that he set by hand differ from the others (build 216: the manager's own uneven levers are no turn). A prop that is off is no turn: the trim holds the plane straight on the others (proc/trim.js's still)
    const m = K[EM]; if ((m & K[MA]) === 0) return false; let lo = Infinity, hi = -Infinity; for (let e = 0; e < NE; e++) if ((m >> e) & 1 && K[EX + e] !== 1 && e !== K[HE] - 1) { const v = K[EL + e]; if (v < lo) lo = v; if (v > hi) hi = v; } return hi - lo > EVEN; }
  const AC12 = [20, 21, 22, 23, 36, 37, 40, TL, AT, ES, HG, SF], IN12 = [20, 21, 22, 23, 26, 27, 37, 77, 121, 133, 134, 135], NONE12 = new Float64Array(12); // build 244: where K holds the twelve numbers of the trim that acts (proc/trim.js's numbers), and where a step's controls bring each of them (proc/inputs.js's c)
  function takes(K, v, c) { // the auto trim's numbers into K: all twelve (v: an array), or with a step's controls c those whose bit v has. Within the flaps' limit, and the props' differential (build 167: proc/grown.js's share: d > 0 lowers the right props, which the step takes as word 40) within its range
    for (let i = 0; i < 12; i++) { let x; if (c) { if (!(v & (1 << i))) continue; x = c[IN12[i]]; } else x = v[i]; const m = i < 5 ? FL.limit * D2R : i === 5 ? 1 : Infinity; K[AC12[i]] = Math.max(-m, Math.min(m, x)); } }
  function acts(K) { for (let i = 0; i < 12; i++) NONE12[i] = K[AC12[i]]; return NONE12; } // the twelve numbers that act
  // Build 318, the tail's stick (proc/touch.js; Tony, 2026-12-29, 16:57 UTC: "always grab tail elevator and rudder. There should be a small blend with the wings at large extents, make a good arcade controller."): one finger holds the elevator and the rudder, so
  const asks = (K) => ((K[19] & 4) === 0 ? 0 : Math.min(1, Math.abs(K[17]) / (LV.own * FL.limit * D2R))); // how much of the attack's place is the finger's (0 to 1). With no pull up or down the plane holds its path itself, also in a turn
  const wing = (u) => { const x = Math.max(0, Math.min(1, (Math.abs(u) - LV.from) / (1 - LV.from))); return x * x * (3 - 2 * x); }; // how far the wings join a pull of the share u of the full rudder (0 to 1)
  const leans = (K) => ((K[19] & 3) !== 0 || (K[19] & 8) === 0 ? 0 : -Math.sign(K[18]) * LV.turn * D2R * wing(K[18] / (FL.limit * D2R))); // the bank into the turn that the wing's strips then hold (rad, the right wing down positive). A finger on a wing banks the plane itself
  function flaps(K, c, live) { // one step of the flaps' control: the step's control inputs (proc/inputs.js's c), then each surface's angle a step nearer its target
    if (c) for (let i = 0; i < 4; i++) if (c[8] & (1 << i)) { const held = c[4 + i] > 0.5; K[15 + i] = held ? Math.max(-FL.limit * D2R, Math.min(FL.limit * D2R, c[i])) : 0; K[19] = held ? K[19] | (1 << i) : K[19] & ~(1 << i); }
    if (c && c[17]) takes(K, c[17], c); // build 161: the auto trim's answer for the plane as it stands (inputs of kind 9)
    { const sm = FL.split / T.rate, sd = K[40] - K[41]; K[41] += sd > sm ? sm : sd < -sm ? -sm : sd; } // build 205: the split between the wing's halves, which moves to the plane as it stands
    if (!live) { K[40] = 0; K[41] = 0; K[15] = 0; K[16] = 0; K[17] = 0; K[18] = 0; K[19] = 0; K[20] = 0; K[21] = 0; K[22] = 0; K[23] = 0; K[36] = 0; K[37] = 0; K[AT] = 0; K[ES] = 0; K[HG] = 0; K[SF] = 1; } // a pull and a trim count only while the air acts
    const h = K[19], dm = FL.rate * D2R / T.rate, lim = FL.limit * D2R;
    let p0 = h & 1 ? K[15] : h & 2 ? -K[16] : 0, p1 = h & 2 ? K[16] : h & 1 ? -K[15] : 0, p2 = h & 4 ? K[17] : 0; // the fingers' pulls: a wing side with no finger mirrors the other side's
    if (!live || K[27] !== 1) { K[24] = 0; K[25] = 0; K[NH] = 0; K[NW] = 0; K[AC] = 0; K[CW] = 0; K[GN] = 0; K[RB] = NONE; K[AB] = NONE; K[RR] = 0; K[AR] = 0; }
    else { // build 244 (spec 9.4): the holds, in a cruise of the game
      const V = Math.max(LV.slow, K[34]), part = (v) => { const u = Math.max(0, Math.min(1, K[34] / v)); return u * u; }, s2 = part(LV.air), rest = K[34] < 0.5 * LV.air, cl = (x, m) => Math.max(-m, Math.min(m, x)), bd = LV.band * D2R, top = LV.most * D2R, off = K[26] - K[36] - leans(K); // off (build 166): the bank past the bank that the trim holds. Build 318: and past the one that the stick asks for
      // the wing. ease: the roll's speed (rad/s) that a rad of strip gives at this speed. hang: the strip that holds a rad of bank in a turn: the outer wing flies faster, and in a climb the plane also turns about its nose. far: the bank to which a finger rolls the plane
      const ease = (K[ES] > 0 ? K[ES] : LV.ease) * V, hang = Math.min(LV.hang, K[HG] / (V * V) + P_.g / V * Math.max(0, K[SP]) / ease), back = LV.roll / ease, far = Math.min(LV.bank * D2R, LV.share * top / Math.max(hang, 0.05)); K[GN] = hang + back;
      if ((h & 3) !== 0 || turning(K)) K[24] = part(LV.slow) * cl(hang * off + back * Math.sign(off) * Math.max(0, Math.abs(off) - far) + K[25], top); // a finger rolls the plane, or the player turns it with the throttles (build 215), so it banks into the turn: only what the turn asks for, and what walked
      else { if (off * K[RR] >= 0 || Math.abs(K[RR]) <= LV.comes * D2R) K[25] += K[GN] / LV.still * cl(off, bd) * s2 / T.rate; if (rest) K[25] -= K[25] / T.rate; K[25] = cl(K[25], top); K[24] = part(LV.slow) * cl(K[GN] * off + K[25], top); }
      let rc = 0.5 * (p0 - p1) * Math.max(1, LV.quick / ease); const both = 0.5 * (p0 + p1); if (rc * off > 0) rc *= Math.max(0, Math.min(1, (far - Math.abs(off)) / (LV.soft * D2R))); p0 = both + rc; p1 = both - rc;
      // the tail (nose): the strip that this plane takes for the attack's place, and against what stands off it
      { K[NW] += (1 - asks(K)) * LV.walk * cl(K[NO], bd) * s2 / T.rate; if (rest) K[NW] -= K[NW] / T.rate; K[NW] = Math.max(-lim - K[22], Math.min(lim - K[22], K[NW])); }
      const s3 = part(LV.firm); K[NH] = s3 * (Math.max(LV.nose, 1 - K[SF]) * K[NO] + LV.lead * K[AR] - K[SF] * K[AC]) + K[NW]; p2 *= K[AIR] === 1 ? 0 : 1 - s3; // (a finger on the tail: its pull is in the attack's place, and near the ground a slow plane's finger moves the strips itself. Build 246: not in the air, where that drove a plane that slowed down in a long pull deeper into its stall)
    }
    for (let i = 0; i < 4; i++) {
      const pl = i === 0 ? p0 : i === 1 ? p1 : i === 2 ? p2 : h & 8 ? K[18] : 0, t = Math.max(-lim, Math.min(lim, pl + (K[42] === 1 ? 0 : K[20 + i] + (i === 0 ? -K[24] : i === 1 ? K[24] : i === 2 ? K[NH] : 0)))), d = t - K[11 + i]; // The pull adds to the trim (build 161). Build 218: while the float carries the plane the strips stand flat, so the spider's webs and her new spars find each of them at its place in the design
      K[11 + i] += d > dm ? dm : d < -dm ? -dm : d;
    }
  }
  function bank(K, sx, up) { // the plane's bank (rad) for the wing's lean, from how far its span's axis and its own up point up. With the nose straight up or down it has no meaning, and it goes to 0: it counts by the cosine of the pitch. Build 246: while a finger pulls the plane through a loop, a plane on its back is level too, so the wing holds it
    // there. Without that the lean rolled it upright at the top of the loop
    let b = Math.atan2(-sx, up); if (up < 0 && (K[19] & 4) !== 0 && K[17] < 0) b -= Math.sign(b) * Math.PI; return b * Math.min(1, Math.hypot(sx, up)); }
  function nose(K, vn, vu, vz, vh, up) { // build 240 (spec 9.4; Tony, 2026-12-21, 07:56, his call A: the old autopilot's rules become how the trim holds the path; and 2026-12-22, 21:04: "It should work together with the auto trim, not against."), made anew at build 244: the attack's place (K[AC], over the trim's), and how far the
    // attack stands off it (K[NO]), from the summary that the step reads: the plane's speed along its own nose and its own up (vn, vu), its climb and its speed over the ground (vz, vh), and how far its own up points up. (Before build 240 nothing read the nose: a plane swung for 4 s and more after each change, and the longest wings with one
    // engine, whose balance point stands where their lift grows, never came out of a dive. Builds 240 to 242 held the nose at the whole climb that the thrust gives. That asked a light plane with two engines, whose props pull more than its weight, for a climb straight up; it held the attack up in a turn, where a wide plane then turned on without end; and it read
    // a damaged plane's drag as a climb to make.) Now the thrust, less what level flight takes (the trim's TL and what the climb taught: TD), gives a path up to LV.climb, and the way to it moves the attack by a little: up by LV.up at the most, down by more. A steeper path walks the attack down, and so does a bank that the wing's strips
    // cannot bring back alone. A finger on the tail asks for an attack: as many degrees as its pull while they are few, and LV.pull at the most. Up to a pull of LV.loop it ends at a path of LV.steep. A longer pull has no end, so it goes on through a loop when the plane has the speed or the thrust for it (build 246; Tony, 2026-12-25, 20:35: "B.", a long pull may loop the plane)
    K[RR] = K[RB] < NONE ? (K[26] - K[RB]) * T.rate : 0; K[RB] = K[26];
    const fast = vz * vz + vh * vh > 1, ga = fast ? Math.atan2(vz, vh) : 0, at = Math.atan2(-vu, vn), top = LV.climb * D2R, dn = LV.down * D2R, ask = asks(K), y = -K[17], u5 = LV.pull * D2R, d5 = LV.push * D2R; // (ga: the path. Under 1 m/s it has no meaning)
    const give = K[WG] > 0 ? Math.asin(Math.max(-1, Math.min(1, (K[TH] - K[TL] - K[TD]) / K[WG]))) : 0, short = Math.max(0, Math.abs(K[GN] * (K[26] - K[36] - leans(K)) + K[25]) - LV.most * D2R);
    K[AR] = fast && K[AB] < NONE ? (at - K[AB]) * T.rate : 0; K[AB] = at; K[AO] = at - K[AT]; K[SP] = Math.sin(at + ga); if (ask < 1) K[CW] = Math.max(-dn, Math.min(0, K[CW] - (1 - ask) * LV.ceil * (ga - top) / T.rate));
    const own = ask < 1 ? Math.max(-dn, Math.min(LV.up * D2R, LV.way * (Math.min(top, give) - ga) * up) + K[CW] - LV.unload * short) : 0, his = y > 0 ? Math.max(-dn, Math.min(u5 * (1 - Math.exp(-y / u5)), y > LV.loop * FL.limit * D2R ? Infinity : LV.way * (LV.steep * D2R - ga))) : -d5 * (1 - Math.exp(y / d5)); K[AC] = own + (his - own) * ask; K[NO] = K[AO] - K[AC]; }
  const EO = { T: 0, nb: 0, n: 0, can: 0 }, lim01 = (v) => Math.max(0, Math.min(1, v));
  const bits = (m) => { let n = 0; for (; m > 0; m &= m - 1) n++; return n; };
  function engines(K, m) { // build 215: the engines at the places m (bits) work from now on, and each takes the plane's own switch, charge and acting lever (K[29] to K[31]), and none is set by hand: a cruise's start, a test, a lab
    K[EM] = m; K[MA] = 0; K[HE] = 0; K[GO] = 0; K[TD] = 0; for (let e = 0; e < NE; e++) { K[EL + e] = K[31]; K[EX + e] = K[29]; K[ET + e] = K[30]; K[EA + e] = K[31]; K[EF + e] = 0; K[EW + e] = 0; K[EB + e] = FBF.motor.BASE; K[EP + e] = 0; } }
  const ORDER = [2, 3, 1, 4, 0]; // the engines' places from the middle out, one side after the other
  function fit(K, pk) { // build 216 (Tony, 2026-12-18, 16:36: "support for up to double 8 per prop, added as pairs are collected"): the blades that the player collected go onto the working engines in pairs (one blade on each of the two rotors), evenly, from the middle out, up to 16 on each. The rest waits
    const m = K[EM], n = bits(m), MB = FBF.motor; if (n === 0) return; const pairs = Math.min(Math.floor((pk ? pk.blades : 0) / 2), n * (MB.MOST - MB.BASE) / 2), each = Math.floor(pairs / n); let more = pairs - each * n;
    for (const e of ORDER) if ((m >> e) & 1) { K[EB + e] = MB.BASE + 2 * (each + (more > 0 ? 1 : 0)); if (more > 0) more--; } }
  function top(K) { // build 215: how far the throttles ask for a take-off, or 0: the big one's place while an engine follows it, and the highest that the player set by hand. The float and the crane act while none stands past its center (Tony: "engines below takeoff threshold")
    const m = K[EM]; if (m === 0) return K[29] === 1 ? 0 : K[28]; let v = 0; for (let e = 0; e < NE; e++) if ((m >> e) & 1 && K[EX + e] !== 1) v = Math.max(v, (K[MA] >> e) & 1 ? K[EL + e] : K[28]); return v; }
  function spent(K, Wn, had, n) { // build 222 (Tony, 2026-12-24, 13:45: "If all engines are knocked off, all tge throttles should be off too, so you naturally float and start frame repairs after a bad crash."): do all throttles go off now. had, n: the engines' places on the plane at the last look and now (proc/grown.js's fitted)
    // The last engine came off: at once, in the air too. Or the plane rests, no engine on it works (its hull broke), and a throttle past its center keeps the float away. A hull's stick that the spider changes in flight stops its engine for a moment, and no throttle moves
    if (K[29] === 1 && K[28] === 0) return false; return (had > 0 && n === 0) || (K[EM] === 0 && top(K) > P_.float.lever && resting(K, Wn)); }
  const TOPS = new Float64Array(NE), CAN = new Float64Array(NE), CS = new Float64Array(NE), I0 = P_.motor.idlePull;
  function rise(f, o) { return f[o + 3] + (f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]) / (2 * P_.g); } // build 216: the height (m) that a plane has with its speed turned into height. A swing of the nose trades one for the other and leaves this alone. Only the thrust and the drag change it
  function engine(K, M, c, ground) { // build 164: the engines in a step (proc/motor.js; spec 9.2). Each has a throttle, a switch, a charge, a blade count and a pull of its own (K[67] on: build 215), on the one motor M that they all have (the pool's bands are split evenly). K[34] is the plane's speed along its nose as the step reads it (m/s),
    // K[35] 1 while an engine acts. c: the step's controls
    // Build 216 (Tony, 2026-12-24, 00:37: "The big throttle is meant to hit a target. The individual throttles are explicit 100-0% thrust, tap off."): the big throttle sets a target for the thrust of all engines together. Its center is the thrust that holds the plane level (K[TL], from the auto trim, with what the climb teaches it: K[TD]),
    // its top is all that they can give, and its bottom is none; the trim holds one attack, so over the center the plane climbs and under it it sinks. The engines that follow it share the target: they open together as a band weakens, as one stops, or as the hamster takes one (build 94's throttle trim). An engine's own throttle is its thrust, a
    // share of the most that it gives at this speed. It holds until the player moves the big one or brings it in line with the others (an input of -1). The big throttle's top turns every prop on and overrides the manager (Tony, 2026-12-15, 18:58)
    // The manager and the hamster are build 94's (its manage and hamsterStep; Tony, 00:37: "One prop is passively charged by the hamster at a time, there was good hamster charging logic in build 94."): one engine at a time goes to standby to be wound, once its charge falls to half, or from three quarters while the charges are even, so that they
    // fall out of step. It goes only while the others can hold the target, and it comes back once it is wound, at full throttle, or when the others cannot hold it any more. In the air he winds one band at a time, the emptiest, and fills it before he moves on. A prop that is off gets its band past full, to 200%, only while no other needs him.
    // Near the ground he winds every band that waits at once (Tony, 2026-12-18, 16:28: "Fast charge charges all props")
    // Build 200 (Tony, 2026-12-18, 15:17: "A super wind button that gives 20% charge a second every 60 seconds", and 15:22: "No it goes to 200%"): K[38] the super wind's wait (s of game time; 0 when it is ready), K[39] 1 while it winds. A press (c[28]) while it is ready
    // and a band is short of its top (M.over: 200%, as the hamster winds a prop that is off) winds every band at SW.rate of a full band a second, whatever the lever, up to that top; the wait
    // starts at the press. A cruise starts with it ready (the start's K.fill)
    const h = 1 / T.rate, LV = P_.motor.lever, SW = P_.motor.superWind, HP = P_.hamster, m = K[EM], n = Math.max(1, bits(m)); let e;
    if (c !== null) {
      if (c[18] & 1) { K[28] = lim01(c[24]); K[MA] = 0; if (K[28] === 1) { K[29] = 0; for (e = 0; e < NE; e++) K[EX + e] = 0; } }
      if (c[18] & 2) { K[29] = c[25] > 0 ? 1 : 0; for (e = 0; e < NE; e++) K[EX + e] = K[29]; }
      if (c[66]) for (e = 0; e < NE; e++) { if (c[66] & (1 << e)) { if (c[67 + e] < 0) K[MA] &= ~(1 << e); else { K[EL + e] = lim01(c[67 + e]); K[MA] |= 1 << e; } } if (c[66] & (32 << e)) K[EX + e] = c[72 + e] > 0 ? 1 : 0; }
    }
    // what each engine gives at the most, with a full band and with its own, and the target
    let off = 1, full = 0, least = Infinity; for (e = 0; e < NE; e++) { K[EW + e] = 0; TOPS[e] = 0; CAN[e] = 0; CS[e] = 0; if (!((m >> e) & 1)) continue; CS[e] = FBF.motor.charge(M, K[ET + e]); if (K[ET + e] < least) least = K[ET + e];
      if (K[EX + e] !== 1) { off = 0; FBF.motor.run(M, 1, false, K[ET + e], K[34], EO, K[EB + e]); TOPS[e] = EO.top; CAN[e] = EO.can; full += EO.top; } }
    K[29] = m ? off : K[29]; K[FU] = full; const u0 = K[28], lv = Math.min(K[TL] > 0 ? K[TL] : 0.5 * full, full), law = u0 <= 0.5 ? 2 * u0 * lv : lv + (2 * u0 - 1) * (full - lv);
    if (K[AIR] !== 1) K[TD] = 0; let want = u0 === 0 ? 0 : u0 === 1 ? full : Math.max(0, Math.min(full, law + K[TD]));
    if (K[AIR] === 1 && full > 0 && u0 > 0 && u0 < 1 && K[WG] > 0 && !turning(K)) { const V = Math.max(1, K[34]), miss = (law - lv) * V / K[WG] - K[VZ]; if (!(want >= full && miss > 0) && !(want <= 0 && miss < 0)) K[TD] = Math.max(-0.5 * lv, Math.min(full - lv, K[TD] + K[WG] / V * miss * h / LEARN)); } // the thrust over the drag, times the speed, is the weight times the climb (VZ: of the height with its speed in it, rise: with the bare height the learning drove the plane's slow swing up and down, since it gave thrust at the low and fast end of each swing). (While the player turns the plane with a throttle of its own, the target learns nothing: it would open the engines on the other side and stop the turn)
    const by = (x) => (K[MA] >> x) & 1, on = (x) => ((m >> x) & 1) !== 0 && K[EX + x] !== 1, set = (x) => Math.min(CAN[x], (I0 + (1 - I0) * K[EL + x]) * TOPS[x]);
    const rest = (x) => { let s = 0; for (let i = 0; i < NE; i++) if (i !== x && on(i)) s += by(i) ? set(i) : CAN[i]; return s; }; // what the others can give
    // the manager
    let held = K[HE] - 1; const all = u0 >= 0.95; if (held >= 0 && (!on(held) || by(held) || all || CS[held] >= 0.98 || rest(held) < 0.97 * want)) held = -1;
    if (held < 0 && !all) { let low = -1, hi = 0; for (e = 0; e < NE; e++) if (on(e) && !by(e)) { if (low < 0 || CS[e] < CS[low]) low = e; if (CS[e] > hi) hi = CS[e]; } if (low >= 0 && CS[low] < (hi - CS[low] < HP.even ? HP.topUp : HP.windAt) && rest(low) >= 1.05 * want) held = low; }
    K[HE] = held + 1;
    // the target, shared by the engines that follow it
    let base = 0; for (e = 0; e < NE; e++) if (on(e) && by(e)) base += set(e); const give = (u) => { let s = base; for (let i = 0; i < NE; i++) if (on(i) && !by(i) && i !== held) s += Math.min(CAN[i], (I0 + (1 - I0) * u) * TOPS[i]); return s; };
    let u = 0; if (u0 === 1 || give(1) <= want) u = u0 === 0 ? 0 : 1; else if (give(0) < want) { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const mid = 0.5 * (lo + hi); if (give(mid) < want) lo = mid; else hi = mid; } u = hi; }
    let soft = false; for (e = 0; e < NE; e++) if (on(e) && !by(e)) { K[EL + e] = e === held ? 0 : u; if (K[EL + e] - K[EA + e] > EVEN) soft = true; } // soft: one engine still opens, so the others let go no faster
    K[TT] = want + 0; K[38] = K[38] - h < 0.5 * h ? 0 : K[38] - h; if (c !== null && c[28] > 0 && K[38] === 0 && K[39] !== 1 && least < M.over) { K[39] = 1; K[38] = SW.every; } // the super wind: a press while it is ready (its wait counts down by the steps, and the last half step's rounding ends it)
    let turns = 0, act = 0, pull = 0, turn = 0, wound = 1;
    for (e = 0; e < NE; e++) { K[EP + e] = 0; if (!((m >> e) & 1)) { K[EA + e] = K[EL + e]; K[EF + e] = 0; continue; }
      const d = K[EL + e] - K[EA + e]; K[EA + e] += d > 0 ? Math.min(d, LV.open * h) : Math.max(d, -(!by(e) && (soft || e === held) ? LV.open : LV.hold) * h);
      FBF.motor.run(M, K[EA + e], K[EX + e] === 1, K[ET + e], K[34], EO, K[EB + e]); K[ET + e] = Math.max(0, K[ET + e] - EO.nb * h); K[EF + e] = EO.T; K[EP + e] = EO.P; turn += EO.n; }
    // the hamster
    const waits = (x) => ((m >> x) & 1) !== 0 && (K[EX + x] === 1 || K[EA + x] <= 1e-9); let need = held >= 0; for (e = 0; e < NE; e++) if (waits(e) && CS[e] < 0.9) need = true;
    const cap = (x) => (K[EX + x] === 1 && (ground || !need) ? HP.over : 1); let go = K[GO] - 1; if (ground) { go = -1; for (e = 0; e < NE; e++) if (waits(e) && CS[e] < cap(e)) K[EW + e] = 1; }
    else { if (go >= 0 && !(waits(go) && CS[go] < 0.99 * cap(go))) go = -1; if (go < 0) for (e = 0; e < NE; e++) if (waits(e) && CS[e] < (K[EX + e] === 1 ? 0.98 * cap(e) : e === held ? 0.99 : 0.9) && (go < 0 || CS[e] < CS[go])) go = e; if (go >= 0) K[EW + go] = 1; }
    K[GO] = go + 1;
    for (e = 0; e < NE; e++) if ((m >> e) & 1) { if (K[EW + e] === 1) K[ET + e] = FBF.motor.wind(M, K[ET + e], h, ground, cap(e) > 1);
      if (K[39] === 1) { const cw = FBF.motor.charge(M, K[ET + e]) + SW.rate * h; if (cw >= P_.hamster.over) K[ET + e] = Math.max(K[ET + e], M.over); else { K[ET + e] = FBF.motor.turnsAt(M, cw); wound = 0; } } // the super wind's share of this step, up to the band's top
      turns += K[ET + e]; act += K[EA + e]; pull += K[EF + e]; }
    if (K[39] === 1 && wound === 1) K[39] = 0;
    if (m) { K[30] = turns / n; K[31] = act / n; } K[32] = pull / n; K[33] = turn / n; K[TH] = pull;
  }
  function uses(K, M, q) { // build 222 (Tony, 2026-12-24, 09:57: "A lean plane can barely maintain level flight at full power (all engines full power, 75% charge.)"): the share that level flight takes of the thrust that all engines on the plane give at full throttle with their bands at PHYS.spider.lean, by the auto trim's
    // newest solve q (its level flight's thrust and speed). Over 1 the plane cannot stay up, and with no balance at all it cannot fly (Infinity). The charge that the bands have now and the props that he turned off do not count
    if (!q || !(q.ok || q.rn < 0.01)) return q ? Infinity : 0; // (a solve that ends with less than 1% of the weight out of balance counts: a plane with no paper on its wing's strips has nothing to roll with, and one part more on one side leaves that much)
    let s = 0; for (let e = 0; e < NE; e++) if ((K[EM] >> e) & 1) s += FBF.motor.run(M, 1, false, FBF.motor.turnsAt(M, P_.spider.lean), q.V, EO, K[EB + e]).can; return s > 0 ? q.level / s : Infinity; }
  function others(K, e) { const m = K[EM]; let s = 0, n = 0; for (let i = 0; i < NE; i++) if (i !== e && (m >> i) & 1 && K[EX + i] !== 1 && i !== K[HE] - 1) { s += K[EL + i]; n++; } return s / n; } // build 215: the mean lever of the other props that turn, or NaN
  function weak(K, e) { const M = K[EA + e], top = K[EF + e]; return top < 0.97 * (I0 + (1 - I0) * M) * TOPS[e]; } // build 216: does the band at place e give less than its throttle asks for (as of the newest step)
  function still(K) { const m = K[EM]; let s = 0; for (let e = 0; e < NE; e++) if ((m >> e) & 1 && (K[EX + e] === 1 || e === K[HE] - 1)) s |= 1 << e; return s; } // build 215: the places whose prop is off, as bits. Build 216: and the one that waits for the hamster at standby, so the trim flies the plane straight on the others
  function pull(K) { const m = K[EM]; let s = 0, n = 0; for (let e = 0; e < NE; e++) if ((m >> e) & 1 && K[EX + e] !== 1 && e !== K[HE] - 1) { s += K[EF + e]; n++; } return n > 0 ? s / n : 0; } // build 215: the mean pull (N) of the props that turn, for the auto trim: it flies the plane as if they all pulled alike, so it does not fight a turn that the player sets
  function pulls(K, P, ent) { // build 215: the engines' pulls into the step's words: 19 their mean, and 72 to 79 what each entry of the props' table pulls past it (ent: the entries' places: proc/grown.js's places). An engine that the page has not named yet takes the mean
    P[19] = K[32]; for (let i = 0; i < 8; i++) P[72 + i] = ent && i < ent.length && (K[EM] >> ent[i]) & 1 ? K[EF + ent[i]] - K[32] : 0; }
  function loose(P, s) { P[19] *= s; for (let i = 72; i < 80; i++) P[i] *= s; } // the props pull with this share of their pull (the float, the crane)
  const FT = P_.float, RL = P_.reel;
  function carry(K, c, P, live) { // build 213: the float in a step (spec 9.6; particle/frame.wgsl's airL does its work). The page sends its goal and its begin and end as inputs of kind 16 (proc/float.js), so a replay holds them. Its share of the weight comes and goes evenly. When the throttle
    // passes its center (Tony: "engines below takeoff threshold"), it lets the plane go at once, and the plane may roll: a share below 0 tells the step to hold it no more along the ground
    if (!live) { K[42] = 0; K[43] = 0; }
    else {
      if (c && (c[40] & 7) === 7) { K[44] = c[41]; K[45] = c[42]; K[46] = c[43]; const h = 0.5 * c[44], p = 0.5 * c[45], r = 0.5 * c[46], sh = Math.sin(h), ch = Math.cos(h), sp = Math.sin(p), cp = Math.cos(p), sr = Math.sin(r), cr = Math.cos(r); // the heading about the world's up, then the pitch about the span, then the roll about the nose
        K[47] = ch * sp * cr - sh * cp * sr; K[48] = ch * cp * sr + sh * sp * cr; K[49] = ch * sp * sr + sh * cp * cr; K[50] = ch * cp * cr - sh * sp * sr; }
      if (c && (c[40] & 8)) K[42] = c[47] > 0 ? 1 : K[42] === 1 ? 3 : K[42];
      if (K[42] === 1 && top(K) > FT.lever) K[42] = 2;
      const d = 1 / T.rate; K[43] = K[42] === 1 ? Math.min(1, K[43] + d / FT.on) : Math.max(0, K[43] - d / (K[42] === 2 ? FT.go : FT.off)); if (K[42] !== 1 && K[43] < 1e-9) { K[42] = 0; K[43] = 0; }
    }
    const f = K[43], s = f * f * (3 - 2 * f); P.fill(0, 80, 84); if (!(s > 0)) { P.fill(0, 44, 56); return; } if (K[42] === 1) { P[80] = RL.near; P[81] = RL.turn; P[82] = RL.part; P[83] = RL.grip; } // build 218: while the float carries the plane, the spider's webs bring what broke off to its place in it (PHYS.reel; airL)
    for (let i = 0; i < 3; i++) P[44 + i] = K[44 + i]; P[47] = K[42] === 2 ? -s : s; for (let i = 0; i < 4; i++) P[48 + i] = K[47 + i]; P[52] = FT.speed; P[53] = FT.turn; P[54] = FT.near; P[55] = FT.grip; loose(P, 1 - s); // (the props pull a plane that floats no more than their share of it: under its center the throttle moves no plane)
  }
  const CN = P_.crane;
  function web(K, c, P, live, pk) { // build 214: the crane's string in a step (spec 9.6; particle/frame.wgsl's webJ does its work). The page sends its numbers as inputs of kind 17 (proc/crane.js), so a replay holds them. The tip goes to its place a step at a time, at the crane's own speed. The throttle past its center lets the
    // plane go at once. While the plane hangs on the string, the props do not pull it
    if (c && (c[48] & 128) && pk && live) pk.sticks += c[63]; // the spider packed the crane before the plane flew off: its sticks join the inventory (Tony, 2026-12-23, 19:13)
    if (!live) { K[51] = 0; K[59] = 0; }
    else if (c && c[48]) { const w = c[48]; if (w & 1) { K[55] = c[49]; K[56] = c[50]; } if (w & 2) { K[54] = c[51]; if (c[52] > 0) { K[52] = K[55]; K[53] = K[56]; } } if (w & 4) { K[57] = c[53]; K[58] = c[54]; } if (w & 8) { K[59] = c[55]; K[66] = c[56]; } if (w & 16) { K[60] = c[57]; K[61] = c[58]; } if (w & 32) { K[62] = c[59]; K[63] = c[60]; } if (w & 64) { K[64] = c[61]; K[65] = c[62]; } }
    if (top(K) > FT.lever) K[59] = 0;
    { const dx = K[55] - K[52], dy = K[56] - K[53], l = Math.hypot(dx, dy), m = CN.sweep / T.rate, f = l > m ? m / l : 1; K[52] += dx * f; K[53] += dy * f; }
    K[51] = K[59] > 0 ? 1 : 0; if (K[51] === 0) { P.fill(0, 56, 72); return; }
    P[56] = K[52]; P[57] = K[53]; P[58] = K[54]; P[59] = K[57]; P[60] = K[60]; P[61] = K[61]; P[62] = K[62]; P[63] = K[58]; P[64] = K[63]; P[65] = K[64]; P[66] = K[65]; P[67] = K[66]; P[68] = K[59]; P[69] = 1 / (CN.r * CN.r); P[70] = 0; P[71] = 0; loose(P, 0);
  }
  function chunk(K, c, P, live) { // build 231 (Tony, 2026-12-24, 22:11: "Rather than webbing the whole plane, the spider webs and fixes the largest near chunk."): the chunk that the spider webs, in a step's words 84 to 91: its box in the design, and 1 while she works on it. The page sends them as inputs of kind 19 (proc/spider.js), so a replay
    // holds them. K[119]: 1 she works on one, 2 (build 239) and the sticks of her segment are free, while what lies beyond them goes home (test/cpu_step.js's putWebs), 3 and every damaged stick is. K[120..125]: its box
    if (!live) K[119] = 0; else if (c && c[84]) { if ((c[84] & 7) === 7) for (let i = 0; i < 6; i++) K[120 + i] = c[85 + i]; if (c[84] & 8) K[119] = c[91]; }
    P.fill(0, 108, 116); if (K[119] === 0) { P.fill(0, 84, 92); return; }
    for (let i = 0; i < 3; i++) { P[84 + i] = K[120 + i]; P[88 + i] = K[123 + i]; } P[87] = K[119] > 1 ? K[119] - 1 : 0; P[91] = 1; if (c && K[119] === 2) for (let i = 0; i < 8; i++) P[108 + i] = c[113 + i];
  }
  function holds(K, c, P, live) { // build 237 (spec 12.5): the birds' holds on the plane in a step, its words 92 to 107 (particle/frame.wgsl's gripJ, biteOf and biteEdges). The page sends them as inputs of kind 20 (proc/birds.js), so a replay holds them. A hold stays from step to step until the bird lets go. K[126..141]: the two holds
    if (!live) K.fill(0, 126, 142); else if (c && c[92]) for (let h = 0; h < 2; h++) { const w = c[92] >> (4 * h), a = 93 + 8 * h, k = 126 + 8 * h; if (w & 1) { K[k] = c[a]; K[k + 1] = c[a + 1]; } if (w & 2) { K[k + 2] = c[a + 2]; K[k + 4] = c[a + 3]; } if (w & 4) { K[k + 5] = c[a + 4]; K[k + 6] = c[a + 5]; } }
    for (let h = 0; h < 2; h++) { const k = 126 + 8 * h, on = K[k] > 0; for (let i = 0; i < 8; i++) P[92 + 8 * h + i] = on ? K[k + i] : 0; }
  }
  function gun(K, c, P, live, ring, q) { // the first gun (Tony, 2026-12-24: "Kick is real"): a shot's kick in a step's words 8 to 11, on the two joints that the word 70 names. The critter takes it with his arms and legs, so it comes over PHYS.guns.legs s of game time, most of it first. K[164]: the two joints (a * 2048 + b; 0: no kick left), K[165..167]: the velocity change that is left (m/s)
    if (!live || P[11] > 1.5) K[164] = 0; else if (c && c[136] === 3) { if (K[164] !== c[140]) K.fill(0, 165, 168); K[164] = c[140]; for (let i = 0; i < 3; i++) K[165 + i] += c[137 + i]; }
    if (K[164] === 0 || P[11] !== 0) return; const dt = FBF.ring.has(ring, q) ? ring.f[FBF.ring.at(ring, q) + 12] : 0, s = 1 - Math.exp(-(dt > 0 ? dt : 1 / T.rate) / P_.guns.legs); // dt: the newest told slot's time, so the kick keeps its pace in the slow motion
    for (let i = 0; i < 3; i++) { P[8 + i] = s * K[165 + i]; K[165 + i] -= P[8 + i]; } P[11] = 1; P[70] = K[164] + 1; if (Math.abs(K[165]) + Math.abs(K[166]) + Math.abs(K[167]) < 1e-3) K[164] = 0;
  }
  function rocks(K, c, P, live, ring, s) { // build 243 (spec 12.10): the raven's stones in a step, its words 116 to 127 (particle/frame.wgsl's rockS). The page sends a stone as four inputs of kind 24 (proc/birds.js), and from then on the step flies it, so a replay needs no raven. K[147..149]: for each stone 0, or the step in which it
    // started, plus 1, while it may still fall: until the summary of a step after that one shows that it lies on the ground, or for ROCK.life s
    P.fill(0, 116, 128); if (!live) { K.fill(0, 147, 150); return; }
    const n = c ? c[124] & 3 : 3; if (c && c[123] === 15 && n < 3) { K[147 + n] = s + 1; P[116] = n + 1; P[123] = c[124] >> 2; P[118] = c[131]; P[119] = c[132]; P[120] = c[125]; P[121] = c[126]; P[122] = c[127]; P[124] = c[128]; P[125] = c[129]; P[126] = c[130]; }
    const q = s - T.lag; for (let i = 0; i < 3; i++) { const at = K[147 + i]; if (at > 0 && ((q >= at && FBF.ring.has(ring, q) && ring.f[FBF.ring.at(ring, q) + 39 + 8 * i] % 4 !== 1) || s - at > ROCK.life * T.rate)) K[147 + i] = 0; if (K[147 + i] > 0) P[117] = 1; }
  }
  const ROCK = { life: 20 }; // s: a stone that fell this long stops, wherever it is (a fall of 2 km)
  function motorOf(Wn) { const pk = Wn.pk, n = Math.max(1, pk.eng); return FBF.motor.make(Object.assign({}, FBF.motor.count(Wn.grow.margs, n), { bands: pk.bands / n })); } // build 203: each engine's motor, on its share of the pool. Build 205: with the pull that a plane with so many engines needs from each (needs: proc/motor.js's needOf)
  const CH = new Float64Array(NE);
  function pool(K, Wn, c) { // build 203 (Tony, 2026-12-18, 19:56: "Bands are distributed evenly between engines alternating sides and recalculated on new engine or engine lost or bands gained.
    // losing the charge energy of the lost engine. Band pickups arrive with full energy and 10% of total capacity per pickup"): the plane's bands are a pool, split evenly between the engines
    // that pull (the odd band's side waits for the engine step's band for each engine). A new engine splits the
    // pool again, and the charge stays; a lost engine takes its share of the charge with it, and its bands stay in the pool; a band pickup's bands join wound, with 10% of the pool's capacity
    // more, up to full (proc/pickups.js's gain). The motor follows the share of each engine (a band's energy grows with its count, so the charge is the pool's too)
    // Build 205: the plane does not feel a motor change: the lever moves to where the new motor pulls as the old one did (at standby and at full it stays), and a new engine shares the pull of the engines before it
    // Build 215: each engine has a charge of its own (CH: a share of a full band). The bands stay split evenly, so an engine keeps its charge when a new one takes a part of its bands, and the new one starts with the mean charge; the unwound bands of a lost engine thin out the charge of the others
    const pk = Wn.pk, G = Wn.grow; if (!G || !G.margs) return; let part = 1, moved = false; const M0 = G.motor, m0 = K[EM], n0 = bits(m0); // part: each engine's pull after, as a share of its pull before
    if (c[34] > 0 || c[29] > 0 || c[109] > 0 || c[142] > 0 || c[147] > 0) for (let e = 0; e < NE; e++) CH[e] = (m0 >> e) & 1 ? FBF.motor.charge(M0, K[ET + e]) : 0;
    if (c[34] > 0 && c[34] - 1 !== m0) { const m1 = c[34] - 1, n1 = bits(m1), kept = m0 & m1, add = bits(m1 & ~m0); let sum = 0, act = 0; for (let e = 0; e < NE; e++) if ((kept >> e) & 1) { sum += CH[e]; act += K[EA + e]; }
      const k = bits(kept), fresh = n0 > 0 ? (add > 0 ? Math.max(0, sum * (n1 / n0 - 1) / add) : 0) : FBF.motor.charge(M0, K[30]); // (a plane with no engine kept its last charge in K[30])
      for (let e = 0; e < NE; e++) { if (!((m1 >> e) & 1)) CH[e] = 0; else if ((m0 >> e) & 1) CH[e] *= Math.min(1, n1 / n0); else { CH[e] = fresh; K[EX + e] = K[29]; K[EA + e] = k > 0 ? act / k : K[31]; K[EL + e] = K[EA + e]; } }
      if (n0 > 0 && n1 > n0) part = n0 / n1; pk.eng = n1; K[EM] = m1; K[MA] &= m1; if (!((m1 >> (K[HE] - 1)) & 1)) K[HE] = 0; if (!((m1 >> (K[GO] - 1)) & 1)) K[GO] = 0; moved = true; }
    const gain = (k) => { for (let e = 0; e < NE; e++) if ((K[EM] >> e) & 1) CH[e] = FBF.pickups.gain(CH[e], pk.bands, k); pk.bands += k; moved = true; };
    if (c[34] > 0 && c[39] > pk.bands) gain(c[39] - pk.bands); // build 206: with the part limits off, the bands that endless flight takes at this count of engines. They join as a pickup's do
    for (let i = 0; i < c[29]; i++) { const cell = c[30 + i]; if (!FBF.pickups.take(pk, cell)) continue; const g = c[79 + i] || 0, k = FBF.pickups.sizeOf(Wn.Wd.valley, cell, g), what = FBF.pickups.kindOf(Wn.Wd.valley, cell, g); // (g, build 225: what the page's pickup held)
      if (what === 1) { pk.sticks += k; continue; } if (what === 2) { pk.paper += k; continue; } if (what === 3) { pk.blades += k; continue; } gain(k); } // build 204: sticks and paper go into the inventory
    if (c[109] > 0) { pk.sticks = Math.max(0, pk.sticks + c[110]); pk.paper = Math.max(0, pk.paper + c[111]); if (c[112] > 0) gain(c[112]); else if (c[112] < 0) { pk.bands = Math.max(1, pk.bands + c[112]); moved = true; } } // build 237: a trade with the crow (an input of kind 21). Its bands join wound, as a pickup's, and the ones that the player gives leave with their share of the charge
    if (c[142] > 0 || c[147] > 0) { const q = FBF.loot.step(pk, c); if (q) { pk.sticks += q.sticks; pk.paper += q.paper; if (q.bands > 0) gain(q.bands); } } // build 262: the birds' chests come and open. Their bands join wound, as a pickup's do
    if (moved) { const M = motorOf(Wn), V = K[34], m = K[EM], n = Math.max(1, bits(m)); let turns = 0, act = 0; G.motor = M;
      for (let e = 0; e < NE; e++) if ((m >> e) & 1) { const t0 = (m0 >> e) & 1 ? K[ET + e] : K[30], t = FBF.motor.turnsAt(M, CH[e]); if (!((K[MA] >> e) & 1) && K[EA + e] > 0 && K[EA + e] < 1) { const T0 = FBF.motor.run(M0, K[EA + e], false, t0, V, EO, K[EB + e]).T; if (T0 > 1e-4) K[EA + e] = FBF.motor.leverFor(M, T0 * part, t, V, K[EB + e]); } K[ET + e] = t; turns += t; act += K[EA + e]; } // (build 216: the engines that follow the big throttle; one that the player set by hand keeps its share)
      if (m) { K[30] = turns / n; K[31] = act / n; } }
    fit(K, pk);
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
        if (K[1] === 3 && Wn.grow && Wn.grow.motor) { const rd = !!Wn.grow.glide.road; K[28] = rd ? 0 : 0.5; K[31] = rd ? 0 : Wn.grow.lever0; K[TL] = Wn.grow.level0 || 0; K[30] = Wn.grow.motor.full; K[34] = rd ? 0 : Wn.grow.glide.trim.V; K[29] = 0; engines(K, Wn.grow.mask0 === undefined ? 1 : Wn.grow.mask0); } // build 164: a cruise starts with a full band, and with the throttle at its center, the thrust that holds the plane level. Build 202: a start on the road (at rest) starts at standby, and the player's throttle takes it off
        if (K[1] === 3 && !Wn.grow && Wn.glide.strips) { for (let i = 0; i < 4; i++) K[20 + i] = Wn.glide.strips[i]; K[40] = Wn.glide.split || 0; K[41] = K[40]; } // build 209: the accept test's glide of a plane of hulls holds its strips at its trim's own angles (proc/trim.js's glide)
        if (K[1] === 3 && Wn.grow && Wn.grow.act) { const lv = K[TL]; takes(K, Wn.grow.act); K[41] = K[40]; K[TL] = lv; } // build 161: a cruise starts with home's plane's trim, and the strips move there at their rate (its level flight's thrust is level0's, above)
      }
      else if (K[0] === 2) home(K, P, Wn); // home: whole again, its strips flat. With a glide in the world the three throws come once, and after a glide home offers the glide again (Tony's call A at build 132)
    }
    if (ctl && ctl[9] > 0 && Wn && K[0] !== 0) home(K, P, Wn); // the Home button (build 135): home from any flight. A cruise has no other end
    P[1] = Wn && K[0] === 1 && K[1] === 3 ? 1 : 0; // the air acts in the glide, from its start until it stops (the throws have none yet)
    K[26] = 0; K[NO] = 0; K[AO] = 0; K[27] = P[1] === 1 && Wn.grow ? 1 : 0; // build 162: the bank for the wing's lean, from the newest summary that this step may read (after the cruise's set)
    if (K[27] === 1 && q > K[3] && FBF.ring.has(ring, q)) { const o = FBF.ring.at(ring, q), qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23], sx = 2 * (qx * qz - qw * qy), up = 1 - 2 * (qx * qx + qy * qy); K[26] = bank(K, sx, up);
      const vx = f[o + 4], vy = f[o + 5], vz = f[o + 6]; nose(K, vx * 2 * (qx * qy - qw * qz) + vy * (1 - 2 * (qx * qx + qz * qz)) + vz * 2 * (qy * qz + qw * qx), vx * 2 * (qx * qz + qw * qy) + vy * 2 * (qy * qz - qw * qx) + vz * up, vz, Math.sqrt(vx * vx + vy * vy), up); } // (sx, up: how far the span's axis and the plane's own up point up)
    flaps(K, ctl || null, P[1] === 1); const rib = FL.words(K, 11, P, 28, K[41]);
    const cut = ctl && ctl[10] > 0 && P[1] === 1; P[38] = cut ? 1 : 0; P[39] = cut ? ctl[11] : 0; // a cut, while the air acts: one a step (the last of the step's)
    P[2] = ctl && ctl[12] > 0 && K[0] !== 0 ? ctl[13] + 1 : 0; // a leave (build 150), in any flight: one a step (the last of the step's), as its number plus 1
    P[16] = 0; P[17] = 0; P[18] = 0; P[19] = 0; P.fill(0, 72, 80); K[35] = P[1] === 1 && Wn.grow && Wn.grow.motor ? 1 : 0; // the wind: none yet. Word 19 (build 156): each prop's pull (N) while the air acts, with the growth on. Build 164: the engine's pull (the prop's motor, its lever and its band)
    if (K[35] === 1) { // the plane's speed along its nose, from the newest summary that this step may read (the band's spend and the prop's pull hang on it)
      let ground = false; // build 201: the hamster's wind near the ground (low)
      if (q > K[3] && FBF.ring.has(ring, q)) { const o = FBF.ring.at(ring, q), qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23]; K[34] = f[o + 4] * 2 * (qx * qy - qw * qz) + f[o + 5] * (1 - 2 * (qx * qx + qz * qz)) + f[o + 6] * 2 * (qy * qz + qw * qx); ground = low(Wn, ring, q); K[VZ] = FBF.ring.has(ring, q - 1) ? T.rate * (rise(f, o) - rise(f, FBF.ring.at(ring, q - 1))) : f[o + 6]; K[WG] = f[o] * P_.g; K[AIR] = ground ? 0 : 1; } else K[AIR] = 0;
      if (ctl && Wn.pk) pool(K, Wn, ctl); // build 203: the pool's changes in this step (its engines, its pickups)
      engine(K, Wn.grow.motor, ctl || null, ground); pulls(K, P, Wn.grow.ent);
    }
    if (ctl && Wn && Wn.pk && ctl[78] > 0) Wn.pk.rank = ctl[78]; // build 219: the player promotes or demotes the plane, at home too
    if (ctl && Wn && Wn.pk && P[1] === 1) { FBF.pickups.spend(Wn.pk, ctl); if (ctl[38] > 0) Wn.pk.form = ctl[38] - 1; } // build 204: the part that the spider builds or takes off in this step, in the inventory. Build 205: and the form that she works toward
    carry(K, ctl || null, P, P[1] === 1 && !!Wn.grow); // build 213: the float, in a cruise of the game
    web(K, ctl || null, P, P[1] === 1 && !!Wn.grow, Wn ? Wn.pk : null); // build 214: the crane's string
    chunk(K, ctl || null, P, P[1] === 1 && !!Wn.grow); // build 231: the chunk that the spider webs
    holds(K, ctl || null, P, P[1] === 1 && !!Wn.grow); // build 237: the birds' holds
    P[95] = ctl && ctl[15] > 0 && P[1] === 1 ? FBF.loot.MAT[ctl[141]] : 0; // build 262: the material of the square that this step builds (particle/frame.wgsl's grwS), in a word that the first hold leaves free
    rocks(K, ctl || null, P, P[1] === 1 && !!Wn.grow, ring, s); // build 243: the raven's stones
    gun(K, ctl || null, P, P[1] === 1 && !!Wn.grow, ring, q); // the first gun's kick
    P[71] = calm(K, s, P, Wn, ring, q);
    P[40] = K[35] === 1 ? K[37] : 0; P[41] = 0; P[42] = rib; P[43] = 0; // (43: a weight in the nose, kg: none since build 295, when the long wing and its easy mode went) (build 205: 42 the rib at the wing's split) build 167: the trim's differential of the props' pull, while an engine acts
    P[3] = Wn && K[0] !== 0 && K[1] !== 4 && !(gv && gv.valley) ? 1 : 0; // the catch, on from the throw until home. Build 179: a splat has none, for its hit is the ground's. Build 199: a cruise in the valley has none
    // (Tony's call 2B at build 163: "the endless flight has a ground, and the plane crashes on it")
    P[4] = 0; P[5] = 0; P[6] = K[0] === 0 ? 0 : -P_.g; P[7] = ctl && ctl[15] > 0 && P[1] === 1 ? ctl[15] : 0; P[27] = ctl && ctl[16] > 0 && P[1] === 1 ? ctl[16] : 0; // word 27 (build 158): a take, the number of the part that comes off plus 1, while the air acts // held at home without gravity; gravity once thrown. Word 7 (builds 154 and 155): a join, the number of the part to build plus 1, while the air acts (a cruise: no part is built in a throw's crash)
  }
  const CLEAR = 0.3, SOON = 0.2, HARD = 2, AFTER = 60, HUSH = 24, HOP = 30, SLOW = 3, REST = 0.3, LATE = 16; // build 288 (Tony, 2026-12-26, 22:32, his phone's log: the whole plane's wreck made 36 of 120 steps a second): on the ground under SLOW (m/s) a break asks for all of the solve for a fifth of AFTER, and a hit for a third of HUSH: in the lab's wrecks every break came out the same. Under REST (m/s), and LATE steps after the last of those, the steps go in pairs (rests). // Claude's numbers. Build 244: calm's room (m) and time (s) before the nearest surface, and the steps after a break. Build 247: the steps after a hit, and those after a touch in which the plane only hops. Build 253: HARD, how fast (m/s) a surface comes nearer when a hit is on its way: a landing's touch comes in at 0.5, and one at 2.5 broke nothing
  function closing(Wn, f, o, t, room) { // build 253: how fast the plane of the summary at f[o] comes toward the nearest surface: the mean of the next t seconds on its way now (m/s; 0 when it does not come nearer), or -1 while no surface stands within its reach, the room (m) and its way in t. A low flight along the ground has a surface near and does not come toward it
    const x = f[o + 1], y = f[o + 2], z = f[o + 3], a = f[o + 4], b = f[o + 5], c = f[o + 6], g = FBF.world.gap(Wn, x, y, z); if (g - f[o + 27] > room + t * Math.sqrt(a * a + b * b + c * c)) return -1; return Math.max(0, (g - FBF.world.gap(Wn, x + t * a, y + t * b, z + t * c)) / t); }
  const BALL = 0.5; // m: no ball of a bird is wider than this (its radius)
  function comes(K, f, o, q) { // build 251 (Tony, 2026-12-26: "And do a performance check."): may a ball of the birds (rocks) meet the plane soon? Up to then every step took all rounds of the solve while a stone fell, so also for the seconds in which one that missed fell on to the ground. The surfaces' own rule: its way to the plane's reach against CLEAR and what it comes nearer in SOON s
    for (let i = 0; i < 3; i++) { const at = K[147 + i]; if (!(at > 0)) continue; if (q < at) return true; const a = o + 36 + 8 * i, x = f[a] - f[o + 1], y = f[a + 1] - f[o + 2], z = f[a + 2] - f[o + 3], d = Math.sqrt(x * x + y * y + z * z), v = -((f[a + 4] - f[o + 4]) * x + (f[a + 5] - f[o + 5]) * y + (f[a + 6] - f[o + 6]) * z) / Math.max(d, 1e-6); // (one that the newest summary does not hold yet counts as near)
      if (!(d - f[o + 27] - BALL > CLEAR + SOON * Math.max(0, v))) return true; } return false; }
  function trade(K, a, b) { for (const o of [EL, EX, ET, EA, EF, EW, EB, EP]) { const v = K[o + a]; K[o + a] = K[o + b]; K[o + b] = v; } for (const o of [EM, MA]) { const m = K[o], x = (m >> a) & 1, y = (m >> b) & 1; if (x !== y) K[o] = m ^ ((1 << a) | (1 << b)); } for (const o of [HE, GO]) K[o] = K[o] === a + 1 ? b + 1 : K[o] === b + 1 ? a + 1 : K[o]; } // build 293: the engines at the places a and b trade their places, with all that they have (proc/slide.js: an outer engine rides one hull farther out)
  function full(K, s) { if (s > K[QT]) { K[QT] = s; by = 0; } } // build 292: the steps up to s take all of the solve (proc/slide.js: the plane has just turned into another one)
  const speed = (f, o) => Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]);
  function calm(K, s, P, Wn, ring, q) { // how much of the solve step s needs (word 71: particle/engine.js's recordSteps): 0 all of it, 1 the plane flies free, 2 it rolls or rests. Build 244: free flight takes one round of the solve in place of two: a climb with a turn agreed to 0.1 degree of heading after 4.5 s, and a super build with 60 parts
    // a second to the last printed digit, with no stick broken in either (tools/fly_trim.js with ROUNDS=1 and 2). Build 247 (Tony, 2026-12-25, 21:55: "Fix whatever is late first. Do a perf scan."): 1 leaves out all that only a contact needs too, so it asks that no loose part is in the step (the summary's word 31: such a part may come to the ground
    // while the plane flies on). And 2, one round, for a plane that rolls or rests: a landing, a roll and a take-off came out the same to the last printed digit with one round and with two. A hit takes all rounds (HUSH), and so does the first touch, since a surface is within reach before it
    // Both: a cruise with nothing that pulls on the plane but the air, its engines, its weight and at rest the float (no web in the air, crane, bird or near stone), no cut or leave in this step, and no break in the last AFTER steps
    if (P[1] !== 1 || !(q > K[3]) || !FBF.ring.has(ring, q)) { K[QT] = s; return 0; } // (build 253: a flight's first steps, until its own summaries are in. Before, 60 steps more)
    const o = FBF.ring.at(ring, q), f = ring.f, F_ = L.flag, fl = ring.u[o + 14], n = f[o + 15] + f[o + 16] + f[o + 17] + f[o + 18]; if ((fl & F_.touch) !== 0) K[QL] = s; const low = K[QL] > 0 && s - K[QL] < HOP && speed(f, o) < SLOW, after = s + (low ? AFTER / 5 : AFTER), hush = s + (low ? HUSH / 3 : HUSH); if (n > K[QB] && after > K[QT]) { K[QT] = after; by = 0; } K[QB] = n; // (build 247: more of them. A mend is no break)
    if ((fl & (F_.hold | F_.hit)) !== 0 && hush > K[QT]) { K[QT] = hush; by = 1; }
    // Build 253 (the phone's log of build 247: the cruise of the whole plane and the start plane's low flight took all of the solve wherever a surface was near, two steps in five, and ran at half of the game's speed there): a surface that is near asks for the contacts' kernels, so for 2. Only one that comes fast asks for all of the solve, for the
    // hit, and for HUSH steps more, since the plane's middle may pass a tree that its wing meets
    const c = closing(Wn, f, o, SOON, CLEAR); if ((c > HARD || P[38] > 0) && s + HUSH > K[QT]) { K[QT] = s + HUSH; by = 2; } // (build 254: a cut is a break too, and its summary comes 6 steps later)
    if (s < K[QT]) { WHY[by]++; return 0; } if (P[2] > 0 || P[11] > 0 || P[38] > 0 || P[68] > 0 || P[91] > 0 || P[92] > 0 || P[100] > 0 || (P[117] > 0 && comes(K, f, o, q))) { WHY[3]++; return 0; }
    if (P[47] !== 0) return 2; // the float carries the plane, and its webs pull lost parts back (word 80): a plane with all of its legs broken came up and was mended the same with one round, at the same steps
    const wd = Wn.wood ? Wn.wood.meets(Wn.box, ring, q, 2 * T.lag / T.rate, Wn.parts, (T.lag + 2) / T.rate) : 0; if (wd > 1) { WHY[4]++; return 0; } // a forest's wood on the plane's way (forestlab/limbs.js), also while the plane rolls or hops: from the summary's step to this one, and two steps more. Build 288: wood that comes near the plane's box, and near no part of it, asks for the contacts' kernels alone (2)
    if (K[QL] > 0 && s - K[QL] < HOP) return 2;
    return c >= 0 || wd > 0 || f[o + 31] > 0 ? 2 : 1; }
  const WHY = new Float64Array(5), REASON = ['after a break', 'after a hit', 'for a surface that came fast', 'for a web, the crane, a bird or a kick', 'for wood']; let by = 0; // build 288: the steps that took all of the solve, by the reason, for the accept test's report
  const why = () => REASON.map((t, i) => (WHY[i] > 0 ? WHY[i] + ' ' + t : '')).filter(Boolean).join(', ') || 'none';
  // Build 287 (Tony, 2026-12-25, 21:55: "Fix whatever is late first.", and his phone's log of build 284: the whole plane's cruise made 76 of 120 steps a second): two steps in a row of a plane that nothing can touch go to the GPU as one slot of twice the time. All of the logic still runs step by step, on each step's own input.
  // Which steps pair up hangs on the step's number and on the logic's own state alone, never on the device's speed, so a replay forms the same pairs and every device flies the same plane
  function rests(K, s, ring) { // build 288: does the plane touch the ground and rest there: on its wheels, on the float, or as a wreck? So slowly that a slot of two steps moves it by no more than a step at twice its speed does, which is half of what a slot of a landing's touch does
    const q = s - T.lag; return s >= K[QT] + LATE && FBF.ring.has(ring, q) && speed(ring.f, FBF.ring.at(ring, q)) < REST; }
  function lone(K, s, ring) { return (s & 1) === 0 || K[0] !== 1 || K[1] !== 3 || s < K[QT] || (K[QL] > 0 && s - K[QL] < HOP && !rests(K, s, ring)); } // before the logic of step s: is it sure that the step goes alone? A pair begins at an odd step
  function far(K, s, P, Wn, ring) { // after the logic of step s, with its input P: may it be half of a pair? It flies free (calm at 1), or a surface is near (2) but none that the plane can meet in the next 0.1 s. A step of the slow motion is a shorter one already (word 41), but not at rest: there the GPU keeps a slot of h (tdecide), and the slow motion holds for 20 s after a crash
    const near = P[47] === 1 || (K[QL] > 0 && s - K[QL] < HOP); if ((P[41] > 0 && !near) || (P[47] !== 0 && P[47] !== 1)) return false; if (P[71] === 1 && !near) return true; const q = s - T.lag, web = P[91] > 0 && !(P[2] > 0 || P[11] > 0 || P[38] > 0 || P[68] > 0 || P[92] > 0 || P[100] > 0 || P[117] > 0); if (!(P[71] > 0) && !web) return false;
    if (near) return rests(K, s, ring); // build 288. (While she webs a chunk the pair takes all of the solve: with one round her webs broke sticks again, and a repair took half as long again)
    if (web || !FBF.ring.has(ring, q)) return false; return closing(Wn, ring.f, FBF.ring.at(ring, q), 0.1, 0.05) < 0; }
  function join(P, Q) { // the pair of the steps with the inputs P and Q, as one slot with the input Q. False when the plane's size, its weight in the nose or its paper changes between them, or a stone starts in the first: then each goes alone. The numbers that change step by step (the strips, the engines' pulls) are the second step's
    // A part that is built or that comes off: up to build 287 a pair held one such event at the most, and while the spider built or took a part in each step no pair formed. Now the first step's runs from its own input, before the slot (particle/engine.js's recordSteps)
    if (P[116] > 0 || P[127] !== Q[127] || P[43] !== Q[43]) return false; for (let i = 108; i < 116; i++) if (P[i] !== 0) return false; // (build 288: nor when the first step names sticks that she lets free or holds again (chunk): a repair whose list got lost stood still for good)
    Q[71] = P[71] > 0 && Q[71] > 0 ? Math.max(P[71], Q[71]) : 0; P[71] = -1; Q[0] = 2 / T.rate; Q[41] = -1; soft(Q); return true;
  }
  function soft(Q) { Q[55] *= 0.5; Q[83] *= 0.5; } // build 288: the float and her webs push toward a speed at a rate (PHYS.float.grip, PHYS.reel.grip, 1/s) that a slot of two steps would overshoot. At half of the rate a slot takes as much of the way as a step does
  const NAMES = ['barely', 'solid', 'fast', 'glide', 'splat'];
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many), deg = (d) => (d > 0 ? '+' : '') + d + '\u00b0';
  function breaks(m, pe, pq, pp) { const e = m % 4096, s = Math.floor(m / 4096); return plural(e, 'glued end', 'glued ends') + ' broken (' + pp + ' in pull), ' + plural(s, 'stick', 'sticks') + ' snapped, ' + plural(pe, 'paper edge', 'paper edges') + ' peeled on ' + plural(pq, 'square', 'squares'); } // a summary's breaks (the broken glued ends, plus 4096 for each snapped stick), its peeled paper edges, the squares with one, and the glued ends that let go in pull
  const shown = new Float64Array(16), cur = new Float64Array(16); let said = '', saidWn = null, saidG = null; // the line as last made, and the numbers it shows (the phase, the throw, the four counts, the catch, a glide's four angles in whole degrees, a cruise's speed and sink in tenths of a m/s): a frame makes the line again only when one changes
  const band = (v, was) => Math.abs(v * 10 - was) < 0.75 ? was : Math.round(v * 10); // tenths, held until the number moves three quarters of a tenth, so a number on a tenth's edge does not flicker
  function low(Wn, ring, q) { // build 201 (Tony, 2026-12-18, 16:03: "While the plane is under 1m the hamster winds at 10/s"): the plane's middle in step q's summary stands within the hamster's
    // groundH (1 m) of the ground under it, build 94's rule (its 0.25 m was "a little too low")
    if (!Wn || q < 1 || !FBF.ring.has(ring, q)) return false; const o = FBF.ring.at(ring, q), f = ring.f; return f[o + 3] - FBF.world.heightAt(Wn, f[o + 1], f[o + 2]) <= P_.hamster.groundH;
  }
  function winds(K, e) { if (e !== undefined) return K[EW + e] === 1; for (let i = 0; i < NE; i++) if (K[EW + i] === 1) return true; return false; } // build 201: the hamster winds a band in the newest step: its prop off or at standby, and the band short of his top (full, or 200% on a prop that is off). e (build 215): the engine at that place
  function windsLow(K, Wn, ring, s) { return !!(Wn && Wn.grow && Wn.grow.motor) && K[35] === 1 && winds(K) && s - T.lag > K[3] && low(Wn, ring, s - T.lag); } // build 201: his fast wind, as step s took it, while an engine acts (the page's shaking wheels)
  function resting(K, Wn) { // build 200: a cruise in the valley at rest on its ground (slower than the stop speed for the stop time): its flight goes on, and the page offers the restart
    const g = Wn && K[1] === 3 ? (Wn.grow ? Wn.grow.glide : Wn.glide) : null; return K[0] === 1 && !!(g && g.valley) && K[2] >= P_.course.stopTime - 1e-9;
  }
  const LIE = { v: 0.04, turn: 0.03, secs: 0.3, most: 3 }; // Claude's numbers: m/s of the plane's middle; its angular momentum over its mass and the square of its reach (1/s: some 0.15 rad/s of turn); s in which it stays under both; s of rest after which no more is asked
  function lies(K, ring) { // build 284 (Tony, 2026-12-22, 21:04: "then it floats after settling and repairs begin"): does a plane at rest (resting) lie still, so that its wobble is over? The summaries of the last secs say so
    if (K[2] >= LIE.most) return true; if (K[2] < LIE.secs) return false; const f = ring.f, n = Math.round(LIE.secs * T.rate);
    for (let i = 0; i < n; i += 3) { const s = ring.newest - i; if (s < 0 || !FBF.ring.has(ring, s)) return false; const o = FBF.ring.at(ring, s), r = f[o + 27]; if (f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6] > LIE.v * LIE.v || Math.sqrt(f[o + 9] * f[o + 9] + f[o + 10] * f[o + 10] + f[o + 11] * f[o + 11]) > LIE.turn * f[o] * r * r) return false; }
    return true;
  }
  function picked(n) { return n > 0 ? ' ' + n + (n === 1 ? ' pickup' : ' pickups') + ' so far.' : ''; } // build 203
  function say(K, Wn, ring) { // the status line for the phase
    if (!Wn) return '';
    cur[0] = K[0]; cur[1] = K[1] | 0; cur[2] = 0; cur[3] = 0; cur[4] = 0; cur[5] = 0; cur[6] = K[10];
    if (K[0] === 1 && ring.newest >= 0) { const o = FBF.ring.at(ring, ring.newest); cur[2] = ring.f[o + 15]; cur[3] = ring.f[o + 16]; cur[4] = ring.f[o + 17]; cur[5] = ring.f[o + 18]; } // in flight: the newest summary's counts
    else if (K[0] === 2) { cur[2] = K[6]; cur[3] = K[7]; cur[4] = K[8]; cur[5] = K[9]; } // stopped: the counts at the stop
    for (let j = 0; j < 4; j++) cur[7 + j] = K[0] === 1 && K[1] === 3 ? Math.round(K[11 + j] / D2R) : 0;
    const mo = Wn.grow ? Wn.grow.motor : null; cur[11] = 0; cur[12] = 0; cur[13] = !resting(K, Wn) ? 0 : !mo ? 2 : winds(K) ? 1 : K[30] >= (K[29] === 1 ? mo.over : mo.full) ? 3 : 2; // build 201: at rest on the valley's ground: 1 the hamster winds, 2 the lever is up, 3 the band at his top
    cur[15] = K[42]; // build 213: the float's state
    cur[14] = Wn.pk && K[0] === 1 && K[1] === 3 ? Wn.pk.n : 0; // build 203: the band pickups that the cruise took
    if (K[0] === 1 && K[1] === 3 && ring.newest >= 0) { const o = FBF.ring.at(ring, ring.newest), f = ring.f; cur[11] = band(Math.sqrt(f[o + 4] * f[o + 4] + f[o + 5] * f[o + 5] + f[o + 6] * f[o + 6]), shown[11]); cur[12] = band(-f[o + 6], shown[12]); } // a cruise: the newest summary's speed, and its sink
    let same = Wn === saidWn && (Wn.grow || null) === saidG; for (let j = 0; j < 16 && same; j++) same = cur[j] === shown[j];
    if (same) return said;
    shown.set(cur); saidWn = Wn; saidG = Wn.grow || null;
    const sp = Wn.Wd.speeds, i = K[1] | 0, n = Wn.glide ? 4 : 3, gl = Wn.grow ? Wn.grow.glide : Wn.glide;
    if (i === 3) said = K[0] === 0 && gl.say ? gl.say : K[0] === 0 && gl.road ? 'Touch to start: the ' + (Wn.grow ? Wn.grow.name + '\'s ' : '') + 'start plane at rest on the road, under the tree by the farm. Push the throttle up to take off down the road. Tap a pickup within 60 m of the plane, or fly near it and it chases you. Bands join yours wound, and wind them 10%. Prop blades go onto the engines. Sticks and paper go to the spider. In the air, pull a trailing edge to bend it, or tap the plane twice to cut it there.' + (Wn.grow ? ' The spider builds the plane to the count of engines at the bottom right. Promote it or demote it there.' : '') : K[0] === 0 ? 'Touch to cruise: ' + (Wn.grow ? 'the ' + Wn.grow.name + '\'s start plane, on its ' + (Wn.grow.props === 1 ? 'prop' : Wn.grow.props + ' props') + ', ' : '') + (gl.valley ? 'from ' + Math.round(FBF.world.VAL.h0 * FBF.world.VAL.scale) + ' m over the valley\'s floor' : 'from ' + Wn.Wd.W.cruise + ' m') + ', at its trim, ' + Math.hypot(gl.v[0], gl.v[1], gl.v[2]).toFixed(1) + ' m/s' + (gl.valley ? ', down the valley.' : ', with no ground in reach.') + ' In the air, pull a trailing edge to bend it, or tap the plane twice to cut it there.' + (Wn.grow ? ' The spider builds the plane to the count of engines at the bottom right. Promote it or demote it there.' : '') :
      K[0] === 1 && cur[13] ? 'At rest on the ground. ' + (cur[15] === 1 ? 'The plane floats while the spider works. ' : cur[15] === 3 ? 'The plane comes down onto its legs. ' : cur[13] === 2 ? 'With the throttle at its center or under it, the spider repairs the plane here. ' : '') + (cur[13] === 1 ? 'The hamster winds the band, 10% a second. ' : cur[13] === 3 ? 'The band is wound. ' : 'At standby or off, the hamster winds the band, 10% a second. ') + 'Push the throttle up to take off, or press Home in the options. ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.' + picked(cur[14]) :
      K[0] === 1 ? 'The cruise: ' + (cur[11] / 10).toFixed(1) + ' m/s, sink ' + (cur[12] / 10).toFixed(1) + ' m/s. Pull a trailing edge to bend it. Tap the plane twice to cut it there. Flaps (edge down +): wing ' + deg(cur[7]) + ' and ' + deg(cur[8]) + ', tail ' + deg(cur[9]) + ', fins ' + deg(cur[10]) + '. ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.' + picked(cur[14]) + ' Home in the options brings it back.' :
      (K[10] ? 'Caught before the ground: ' : 'Stopped: ') + breaks(K[6], K[7], K[8], K[9]) + ' (red). Touch to bring it home.';
    else if (K[0] === 0) said = 'Touch to throw: ' + NAMES[i] + ', ' + sp[i] + ' m/s (throw ' + (i + 1) + ' of 3' + (n === 4 ? ', then the cruise).' : ', in turn).');
    else if (K[0] === 1) said = 'The ' + NAMES[i] + ' throw, ' + sp[i] + ' m/s: ' + breaks(cur[2], cur[3], cur[4], cur[5]) + ' so far.';
    else said = (K[10] ? 'Caught before the ground: ' : 'Stopped: ') + breaks(K[6], K[7], K[8], K[9]) + ' (red). Touch to bring it home.';
    return said;
  }
  return { wing: wing, trade: trade, HARD: HARD, closing: closing, NE: NE, EM: EM, EL: EL, EX: EX, ET: ET, EF: EF, EA: EA, EB: EB, EP: EP, TL: TL, TD: TD, TT: TT, TH: TH, MA: MA, HE: HE, GO: GO, VZ: VZ, WG: WG, AIR: AIR, FU: FU, AT: AT, NO: NO, AO: AO, RR: RR, SF: SF, AC: AC, CW: CW, takes: takes, acts: acts, NH: NH, NW: NW, nose: nose, bank: bank, rise: rise, uses: uses, spent: spent, fit: fit, engines: engines, top: top, bits: bits, pulls: pulls, pull: pull, still: still, weak: weak, others: others, turning: turning, make: make, step: step, say: say, breaks: breaks, NAMES: NAMES, flaps: flaps, engine: engine, carry: carry, web: web, chunk: chunk, holds: holds, rocks: rocks, full: full, calm: calm, pool: pool, motorOf: motorOf, resting: resting, lies: lies, lone: lone, far: far, join: join, WHY: WHY, why: why, SLOW: SLOW, REST: REST, LATE: LATE, soft: soft, low: low, winds: winds, windsLow: windsLow };
})();
