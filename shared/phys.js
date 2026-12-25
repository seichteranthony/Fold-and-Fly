// Build 94's tuned numbers (flight.js lines 14 to 109), ported as they are (the port map). Some entries serve old models; each module
// that uses a number brings it into play, and the spec's later calls replace some of them (FBF_spec.md, Appendix A).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.PHYS = (function () {
  'use strict';
  const PHYS = {
    air: { rho: 1.225, nu: 1.5e-5 },  // air density (kg/m^3) and kinematic viscosity (m^2/s) at sea level
    g: 9.81,                           // m/s^2
    rate: 120,                         // physics steps per second (spec B2)
    plate: {
      cn90: 1.17,                      // flat-plate normal-force coefficient broadside (Hoerner, square plate)
      stallBase: 12,                   // deg: stall onset of a high aspect ratio flat plate
      stallLowAR: 30,                  // deg: extra stall delay as the aspect ratio falls toward zero
      stallARScale: 1.4,               // aspect ratio scale of that delay
      stallWidth: 3.5                  // deg: width of the smooth stall blend
    },
    lattice: { strip: 0.015, chord: 0.03, maxStrips: 8, maxChord: 6, budget: 320 }, // vortex lattice spacing (m) and caps; a matchstick plane with more panels than the budget gets coarser panels (build 74: the step costs as the panels squared)
    sling: { k: 8, drawMax: 0.25, bandMass: 0.0006, efficiency: 0.9, handHeight: 1.5, swayDegPerN: 0.75 }, // base slingshot (spec D3)
    tab: { min: -30, max: 45 },        // deg: range of a trim tab bend
    rudder: { max: 6, chord: 0.02 },   // deg either way, and m: the tail's rear corner of the keel bends as a rudder
    wind: {                            // the valley air: calm under the tree canopy, gusty above it
      canopy: 10,                      // m: height of the treeline above the ground
      canopyWind: 0.8,                 // m/s: gentle wind inside the canopy, blowing away from the goal
      topWind: 2,                      // m/s: wind above the canopy; its direction is fickle
      canopyGust: 0.12,                // m/s: gust strength inside the canopy
      topGust: 0.08,                   // steady turbulence above the canopy, as a share of the wind
      gust: { spacing: [40, 90], length: [15, 30], peak: [1.2, 2.4], canopy: 0.2 }, // now and then a gust rolls through: m apart, m long, m/s at its peak above the trees, share felt inside the canopy
      gustMin: 2, gustMax: 30          // m: the smallest and largest gust eddies
    },
    trim: { minStaticMargin: 0.05,     // a correct trim must be stable in pitch: neutral point at least 5% of the mean chord behind the CG
      attached: 0.85,                  // and keep the flow at least 85% attached on every lifting panel (build 71): near the soft stall a plane slowly spirals
      maxSideslip: 3, maxBank: 8 },    // deg: a folded plane is flyable when its straight trim needs no more crab or bank than this
    spider: { ground: 3, // build 214 (Tony, 2026-12-23, 21:30: "Stopped onbthe ground engines off, the spider should repair 3x as fast."): how many times as fast she works and walks while the float carries the plane at rest
      stick: 0.2, patch: 0.1, batch: 4, speed: 4.5, // s: the spider puts back a stick, patches a paper panel; s between rebuilds; m/s it walks to each job
      catch: [0.9, 0.2], reel: [0.01, 0.045],         // its webs catch a part that breaks loose this long after the break (s), and it reels them in at m/s: [the starting spider, the fully upgraded one]
      grip: 4, double: 0.4, snug: 0.02,               // Hz a caught part swings at on fresh webs; s for the webs' stiffness to double while the part stays out of place; it reels each web 2% shorter than the stick it stands in for
      fit: { bend: 1.5, gap: 0.001 },                 // build 205: how far off its place a new stick between two joints that stand may be when she glues it: times the glue's break bend, and m of its length. The frame gives at once and the stick stands in its place. Builds 189 to 204 held a new stick to a damaged stick's rule (its glue at rest: 0.2 mm), so a plane that flies while it grows kept holes that nothing closed [Claude's numbers, from flights of the growth]
      tight: 1, settle: 0.3,                          // deg and s: a part that stays this close to its place this long is held; a caught part still this long is built in where it hangs
      mass: 0.00025,                                  // kg: the spider's weight, a quarter gram
      load: { sticks: 20, paper: 20 },                // build 156: what she carries (Tony, 2026-12-13: "The spider can carry 20 sticks and 20 paper"); for more she goes to the nearest engine (Tony, 2026-12-11)
      lean: 0.75,                                     // build 222 (Tony, 2026-12-24, 09:57: "A lean plane can barely maintain level flight at full power (all engines full power, 75% charge.)"): the bands' charge at which all engines at full thrust must still hold a plane level that has too little paper. Below that the plane sizes down
      superBuild: { fix: 0.01, speed: 4500, charge: 60, run: 8 }, // the super build (build 157; build 156's super heal. Tony, 2026-12-14: "a slow charging super heal power that cuts the fix times to 0.01s and gives the spider infinite parts for a bit"; 2026-12-15: "Super heal should be super build", and "For super build the spider \"teleports\" with an extreme travel speed"): the fix time in its run (s: Tony's), and Claude's numbers: her speed in its run (m/s: 1000 times her walk, so the longest way on the big daddy takes 0.6 ms and a part takes its fix time alone, a step), s of cruise for a full charge, and s of game time that a run lasts
      look: 60, horizon: 30, drift: 5, bank: 3,      // she aims at the far end of the valley: at least 60 m and 30 s of flight ahead, so the plane centers over about 30 s; she turns the track onto that aim over 5 s (much quicker than the centering, so it does not swoop), with at most 3 deg of bank
      steady: 0.005, share: 0.04, pull: 10,          // rad/s: a roll slower than this is not growing; strength: the share of an edge's travel she uses at most (0.1 at full strength), and deg/s she changes it
      wits: 1.5, foresee: 2, ease: 4, firm: 0.8, sense: 0.08 }, // deg of error she lets be; s she looks ahead in the roll; s she takes an error back over; s she changes the roll rate over; s she takes to feel a roll
    birds: {                           // birds of the valley, 1.5 times life size, after Tony's SKY RATS doc: one role each
      scale: 1.5, high: 1, wait: 60, rock: 0.03, grip: 10, peck: 3, // a plane above the treetops for 60 s draws the next bird (below them it breaks off); kg of a rock; a strike's force in the bird's weights: talons, beak
      kinds: { // role; span (m), mass (kg), cruise and dash speed (m/s), turn rate (rad/s), at life size; passes before it leaves
        crow: { name: 'crow', role: 'trader', tier: 0, span: 0.2, mass: 0.02, cruise: 11, dash: 18, turn: 2.5 }, // small, for now; its kind may change
        merlin: { name: 'merlin', role: 'nipper', tier: 1, span: 0.6, mass: 0.2, cruise: 14, dash: 24, turn: 3.2, passes: 4 },
        falcon: { name: 'peregrine falcon', role: 'harrier', tier: 2, span: 1.0, mass: 0.9, cruise: 15, dash: 30, turn: 2.6, passes: 3 },
        raven: { name: 'raven', role: 'dropper', tier: 1, span: 1.2, mass: 1.2, cruise: 12, dash: 20, turn: 2.2, passes: 3 },
        eagle: { name: 'golden eagle', role: 'butcher', tier: 5, span: 2.1, mass: 4.5, cruise: 13, dash: 26, turn: 1.4, passes: 2 },
        starlings: { name: 'starlings', role: 'swarm', tier: 2, span: 0.4, mass: 0.08, cruise: 16, dash: 20, turn: 2.8, passes: 1, flock: 24 }, // one bite each, then done (Tony, build 61)
      },
      wares: ['a bent key', 'a bottle cap', 'a blue button', 'a glass marble', 'a ring pull', 'a thimble', 'a foil star', 'a lost earring', 'a toy wheel', 'a doll\'s shoe'],
      taunts: ['Still here!', 'You missed a spot!', 'Nice tail. Shame if something happened to it.'] // the Tail Nipper's, from Tony's doc
    },
    damage: { micro: 7 }, // the perf spec's damage classes (build 85): a small break is 1 to 7 sticks
    slowmo: { window: 10, half: 30, floor: 0.15, ease: 1 }, // slow motion (Tony, build 88): each stick lost in the last window s of real time counts, fading out over it, and so does each stick of a part that hangs loose; past a small break (damage.micro) time runs at 1 / (1 + sticks past it / half), never slower than floor; it speeds up again over ease s of real time (a play-feel number)
    hamster: { mass: 0.0015, speed: 0.6, rate: 0.02, ground: 0.1, groundH: 1, windAt: 0.5, topUp: 0.75, even: 0.1, keepUp: 1.2, over: 2, overRate: 0.75 }, // ...; the manager idles a prop to be wound at half charge, or from three quarters while every prop is within 10% of the rest (build 82); keepUp: the margin his winding keeps over the power of level flight, in the bands a plane needs // Captain Chris P. Hamster: kg, m/s along the wing, the share of a full band he winds each second, that share on the ground, and how near the ground counts (Tony, build 57)
      // build 201 (Tony, 2026-12-18, 16:03: "While the plane is under 1m the hamster winds at 10/s. There is a good prototype on build 94 but it's height was a little too low"): groundH 1 m (build 94's 0.25), the plane's middle over the ground under it
    build: {                           // the matchstick plane (spec section 5)
      stick: { length: 0.048, mass: 0.00009, width: 0.0021, cd: 1.08, cdEdge: 0.27 }, // a wooden matchstick: 48 mm, 0.09 g, 2.1 mm square; drag coefficient bare, and along a paper edge
      paper: 0.0225,                   // kg/m^2: thin covering paper
      prop: 0.0005, wheel: 0.0015,      // kg: a prop at each hull's nose (build 94's number; build 211: the game's plane names its own, 5 g: proc/grow.js's propMass), and the hamster's wheel behind it (as heavy as the hamster); bands weigh nothing, so capacity can grow wild
      gear: { leg: 80, back: 1, rise: 1.5, wire: 0.0006, wireMass: 0.00222, wheel: 0.0003, radius: 0.012, width: 0.004 }, // the landing gear (build 165; Tony's wire and wheel gear): steel wire of 0.6 mm (m) and its mass (kg/m: 7850 kg/m^3), a light wheel of 24 mm (kg), its radius (m) and its width (m; main.js draws the wheel with it). Along its length such a wire is about as stiff as a matchstick (5.7e4 N against 4.0e4 N), so a wire link keeps a stick's stiffness in the frame. Build 212 (Tony: "Those legs are made of springy wire. So is the tail pin. It's meant to have that little bounce."): the wire's bend sits between the wheel's or the pin's joint and the ground, a spring of leg N/m under each. A leg gives back less the faster it springs out, down to a twentieth at back m/s, so a slam does not throw the plane. A leg that the spider builds under the ground takes the weight slowly, from none to its whole share in rise s, so it lifts the plane onto it with no jolt
      joint: 0.0015,                   // m: stick ends this close form a joint
      rupture: 55e6,                   // Pa: bending strength of aspen and poplar, the woods of matchsticks
      pushSnap: 60,                    // N: a stick or a wire snaps when its push along its length passes this (Tony's A of 2026-12-16, 22:54: "60N"; build 186). A matchstick's Euler load with both ends free to turn is 63 N
      across: 0.35,                    // build 221 (Tony, 2026-12-24, 09:57: "Put sticks across the diagonal as needed for the depapering process."): a square with no paper needs a stick across once a corner of it stood off its shape by this part of what paper takes. Claude's number: build 221 had 0.5, where each stick's end is halfway to the bend at which its glue breaks if the corner's sticks share it. In build 222's lab the start plane with no paper on its hull cracked an end of its nose while its squares stood off by 0.4 of it
      overspeed: { speed: 7, cap: 3 }, // build 190 (Tony, 2026-12-16, 21:25: "when speed is over 7ish, we should start losing squares to overspeed", and 21:37): a paper seam of the plane lets go when its square's airspeed passes speed (m/s) times the seam's dice, so a critical seam at 5 m/s; at most cap seams a second over the plane (Claude's number, from his "a few per second")
      paperPerStick: 0.0012,           // m^2: covering paper that comes with each matchstick (spec 5.2)
      contactTime: 0.002,              // s: how long an impact on wood or bark lasts; force = impulse / time
      groundTime: 0.01,                // s: an impact on grass and soil at 1 m/s lasts this long, because the ground gives (shorter when harder)
      wood: 9e9,                       // Pa: stiffness of aspen along the grain
      glue: { E: 2e7, t: 3e-4, strength: 2e6, endGrain: 0.3, lossPeak: 0.2, lossAt: 1, scatter: 0.25, tack: 0.05, fade: 0.06, crit: 0.05, critShare: 5 / 7, whole: 1.5, cracked: 0.8, through: 0.6 }, // build 230 (Tony, 2026-12-24, 22:01: "It's gotta be a little stronger", "I want it to shatter clean kinda without breaking the bulk so much in a light crash", and 22:23: "some splintering was desirable to keep the carnage feel and blow some panels around"): the glue at a joint is one lump. While it is whole, each end there holds whole times the glue's strength. With a crack in it, each end that is left holds cracked times. When the part through of its ends has let go, the joint holds no paper: each square's two edges that meet there let go [Claude's numbers, from a ladder of crashes of the start plane]. hot glue (EVA hot melt, Tony's target at build 117): its stiffness (Pa, its relaxed one: an EVA hot melt's tensile modulus is 20.4 MPa, PMC12878813), the blob at a butt joint (m), the stress it holds (Pa: a play-feel number, Tony at build 120: the glue went on a little cold and did not bond well, so it holds less than a datasheet's best case, 1.7 to 3.6 MPa in Bostik's Thermogrip sticks; its final value waits for the game's feel), the share of that a butt joint on end grain holds in tension, its loss (build 121: its loss tangent, and the frequency where it holds that value at room temperature, Hz. Build 124 spreads it over four relaxations, one a decade from that frequency, proc/frame.js's loss: EVA's loss tangent 0.19 in a 30 C frequency sweep and a relaxation from its vinyl acetate near 27 C at 1 Hz, Discover Materials 2026, 10.1007/s43939-026-00803-3, and hot melts' loss tangents of 0.1 to 0.3 at 25 C, EP3131995B1), and the scatter of each glued end's strength (a seeded share either way, spec 5.2; a play-feel number, build 107). A broken glued end's tack (N) and the stretch at which it fades to nothing (m), after which the link severs (Tony at build 117: "just fade over stretch so that 6cm has no holding force left, the link severs, and the part falls away", and at build 118: the fade starts from a tack of 0.05 N; build 128) Build 182 (Tony, 2026-12-17: both, snaps free their paper and every seam gets its own dice; at 21:37 on 2026-12-16: "put critical fails down near 5" against squares lost over 7ish m/s): a paper seam's dice is the glue's scatter, but one seam in 1 / crit (a d20's 1, Claude's) is a critical fail at critShare of the glue's strength, 5 / 7, so a pull that peels it is (5 / 7)^2 of the usual one, as the air's pull at 5 m/s is of its pull at 7 m/s
      paperShear: 2e4                 // N/m: the covering paper's shear stiffness (shear modulus times thickness)
    },
    motor: {                           // the rubber motor and its prop (spec 5.4, 9.4)
      energy: 1000, bandMass: 0.00325, // J/kg: what an office rubber band stores at full winds, and the rubber in one band (for its energy only: in the game a band adds no weight). Build 204 (Tony, 2026-12-22, 08:31: "We need to make the bands stronger individually. That's ridiculous numbers."): 3.25 g, a wide band, 6.5 times build 203's 0.5 g. So the two-prop plane flies on without end, the hamster on one engine, with about 26 bands an engine, Tony's goal of build 71 (carry, proc/motor.js: it took 171)
      turns: 400,                      // full winds for one band; bands side by side take fewer (turns ~ 1/sqrt(bands))
      idlePull: 0.01,                 // standby: a prop turns just fast enough to pull 1% of its full pull
      liftOff: 2,                     // at full power the props pull this many times the drag of the glide (raised from 1.25 at build 74: the cap came before counter-rotating props and the throttle trim)
      oneDown: 1.5,                   // with one prop idle to be wound, the rest pull this many times level flight's drag at half charge (build 82): the bare frame's glide sizes it, and one-sided flight drags more
      lever: { open: 0.67, hold: 4 }, // per second: a prop brake loosens at most this fast (1.5 s from held to free), and sets this fast
      superWind: { rate: 0.2, every: 60 }, // build 200 (Tony, 2026-12-18, 15:17: "A super wind button that gives 20% charge a second every 60 seconds", and 15:22: "No it goes to 200%"): a press winds the band at this share of a full band a second up to the band's top (hamster.over, 200%: the motor's M.over), and the button is ready again this many s of game time after the press
      prop: { CT0: 0.1, J0: 1, CQ0: 0.0085, CQz: 0.03, stopDrag: 0.003 }, // stopDrag: drag area of a still blade per diameter squared. Build 165 (Tony's call B, 2026-12-15: the blades fold back when the prop is off, so it drags only a little): a blade of 6% of D squared that lies back along the air, at a drag coefficient of 0.05 (its two faces' friction and its edge). Build 94: 0.036, the same blade across the air at 0.6 // CQz: the share of its torque a prop still takes where it pulls nothing (its blades' own drag) // thrust and torque coefficients: CT = CT0 (1 - J/J0), CQ = CQ0 (1 - J^2/(2 J0^2)); each plane's prop diameter is matched to it
      snapFrom: 0.85,                  // past this share of full winds, each turn may snap the band
      windStep: 0.1                    // each extra winding pickup lets the band take 10% more turns
    },
    course: {                          // the endless run
      riverLd: 4.22,                                  // the river valley's floor falls 1 m in every 4.22 m, the glide of the first sample glider it was cut for (build 80: the sample planes are gone)
      margin: 0.05,                    // the floor falls this share steeper than the dart's glide over the ground
      bowl: 60,                        // m: radius of the valley's cross-section
      bendAmp: 12, bendLen: 260,       // m: the valley winds from side to side
      cell: 10,                        // m: trees and pickups are laid out in cells along the valley
      meadow: { share: 0.15, length: 360 }, // the floor's slope swings 15% each way over 360 m: steeper runs, then gentler meadows; same mean
      channel: 8,                      // m: half-width of the clear channel along the valley's middle; few trees grow in it
      thermal: { every: 40, chance: [0.25, 0.6], radius: [7, 12], core: [2.5, 4.5], top: 60 }, // per 40 m cell, steep run to meadow; m; m/s; m
      riverThermal: { every: 40, chance: [0.45, 0.85], radius: [9, 15], core: [3, 5], top: 60 }, // the river's: more, wider and stronger, over its sunny gravel
      slope: { speed: 3, depth: 8, sun: [0.8, 0.6], min: 0.17 },  // sunlit slopes: warm air creeps uphill at up to this speed (m/s), in a layer this deep (m); the sun's direction
      treeHeight: [10, 15], trunkRadius: [0.16, 0.26],
      grabRadius: 0.35,                // m: a pickup this close to the plane's center is collected
      tapRange: 60,                    // m: a tap collects a pickup this close to the plane (the matchstick plane cannot dive for them)
      friction: 0.5, wheel: 0.08,      // paper on grass and bark; a leg's small wheel rolling on short grass. No restitution: a bounce comes from the contacts' stiffness and the frame (Tony's call 2A at build 104)
      stopSpeed: 0.4, stopTime: 0.6,   // m/s and s: slower than this for this long, the plane has stopped
      runway: { length: 25, halfWidth: 4 }, // m: a garage's strip
      garage: { first: 1800, every: 5400, drop: 50 } // m: the paper run's first garage (3:00 at 10 m/s, Tony), the next ones after it, and the cliff below each strip
    },
    float: { lever: 0.5, tilt: 45, speed: 0.08, turn: 0.35, near: 4, grip: 48, on: 0.5, off: 1.5, go: 0.5, rest: 0.75, gap: 0.0005 }, // build 213 (Tony, 2026-12-22, 20:11: "I think the correct solve for the ground is to "float" the plane when it's mostly stopped and engines below takeoff threshold ... Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped", and 21:04: "The plane on its belly will lift when you turn all the engines off."). Claude's numbers:
      // the throttle under which it acts (its center); deg: a plane that leans more than this waits for the crane; m/s and rad/s: how fast it carries and turns the plane; 1/s: how it slows near the stance, and its grip on that speed; s: its share of the weight comes (on), goes when the spider is
      // done (off), and goes when the throttle passes its center (go); s that she must rest before it sets the plane down; m that the wheels and the pins stand over the ground at the stance that it aims for, so no leg takes weight or grips while the plane floats
    reel: { near: 3, cap: 0.2, part: 1.5, grip: 100 }, // build 218 (Tony, 2026-12-23, 19:54: "It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff.", and 21:30: "It's meant to smooth the red sticks into shape repairing broken sticks in place. I
      // think this needs to be a gradual walk of adjustments till the plane is back into shape."): while the float carries the plane, the spider's webs pull each joint to its place in the plane, and a damaged stick that stands too far off its design holds nothing until it fits again. Claude's numbers: 1/s: how a joint slows near
      // its place; m/s: the most speed of a joint of the plane, and of a joint of a part that broke off; 1/s: the webs' grip on those speeds, under one step's rate (120): with more the pull at a slot's start turns the speed round
      // within the slot, and a wreck's smallest parts flew apart at 400
    crane: { height: 1.6, sweep: 0.7, r: 0.13, lead: 0.2, lean: 0.7, spin: 0.9, vin: 0.5, vout: 0.4, lift: 0.9, cap: 1.4, slack: 0.02, over: 0.04, up: 0.8, near: 0.012, wide: 0.7, turn: 60, end: 20, pitch: 9, round: 0.7, stall: 1.2, tries: 12, limit: 14, beside: 0.5, ahead: 0.6, reach: 1.1, rise: 2.5, rest: 1, pack: 1.5, sticks: 12, gone: 40, watch: 8 } // build 214 (Tony, 2026-12-22, 21:04: "The spider builds a crane nearby, lifts and winches it over", and 2026-12-23, 19:13: "The crane is free and packing it up before flying off gives some extra sticks."). Claude's numbers:
      // m that the string's tip hangs over the ground by the plane; m/s of its trolley; m, the reach of the string's strands on the plane; m that the tip runs ahead of the end that it lifts, while the plane lies (lead) and once that end stands over the plane's edge (lean); rad/s at which the winch turns the plane, and m/s that it takes the string in at the most
      // (vin); m/s at which the string runs out under the plane's whole weight; the winch's pull at rest, the most pull, and the pull that keeps a slack string straight (all in the plane's weight); m that the balance point must stand past the plane's edge before the winch lets it down; how far the plane's own up must point up when it is right side up (0 to 1); m over its lowest point
      // that still touches; m of span from which a plane on its back comes over its nose, and not over a wing; deg off the way down the valley from which the string walks the nose round, and to which; deg that the nose comes up for that, and m that the tip goes ahead of it; s with no more turn that end a try; the tries; s that a move lasts at the
      // most; m from the plane's farthest point to the mast, m that the mast stands along the plane's way over, and m of the jib past the plane's middle; s in which she builds the crane, rests after her last repair, and packs it; the sticks that it gives; m at which a crane that stayed behind is gone; s after the last move in which the view still holds the crane
  };
  return PHYS;
})();
FBF.D2R = Math.PI / 180;
