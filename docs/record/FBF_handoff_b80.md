# FOLD → BUILD → FLY: handoff at build 80 — the plane design brief

`fold-build-fly_b80.html` is the game. `fbf_sources_b80.zip` holds the sources. To build, run `python3 build.py b81` in `src/`. It writes `build/fold-build-fly_b81.html`. To test, run `node run_tests.js` (fold suite 17 tests, flight suite 33 tests, all pass at build 80).

## Your role

- Wear an aircraft design enthusiast's hat. Know real aircraft design: static margin and tail volume, dihedral and the spiral mode, Dutch roll, fin size, power effects, and the twin-boom and multi-boom layouts (Lockheed P-38, Fokker G.I, Northrop P-61, Fairchild C-119, Nord Noratlas, Cessna 337). Bring that knowledge to planes of matchsticks, glue and paper.
- Tony makes every design call. Ask him explicit A/B questions with one recommendation, and keep the questions few.
- Tony writes the characters. Do not invent them.

## Where we are

- At build 80, Tony deleted every sample matchstick plane, to start the planes again. The build page's Sample list is empty (`SAMPLES` in `ui.html`).
- The game keeps the paper dart stage (leave it as is), the open stick builder, the flight physics, the critters (the hamster, the manager, the spider), the birds, the river and the paper valley.
- The tests that need a matchstick plane are parked in `tools/parked/parked_tests.js`, with the old probes. They are the specs for the motors, props, hamster, manager, trims, autopilot, spider, frame, breaks, gear, birds and the river. Bring each back onto the new planes.
- The river's floor slope is now a course constant (`PHYS.course.riverLd`, 4.22), no longer the old sample glider's glide.

## What Tony wants: the plane family

- A progression of planes that grow. Each has a center mass: a crew box with windows. Each has multiple tails. The wings grow with more engines as the planes grow, and the tail grows with them.
- The direction from builds 76 to 79, which still stands:
  - A box pod, a little pointed at the front and back, with papered sides, windows one cell tall and three bays long, and a platform inside at each pair of windows.
  - A high wing on the box's roof, braced by struts from the box's floor.
  - Props on band spars with real length, slung under the wing from ahead of it to behind it.
  - Booms on either side of the crew box: twin booms at two and three engines, three tail pylons at five engines. A middle tail stays small beside the booms' tails (a big middle tail looked odd).
  - The sizes Tony asked for: a third of the box (two windows, two props), two-thirds (four windows, three props), and the full box (six windows, five props: "the big daddy").
- The big daddy, the final boss plane, is a beauty spend that must fly on 5000 bands.
- This is arcade flight: a little cheating for fun is fine (for example, braces count as faired paper).
- Earlier calls that may still matter: the tutorial set was a two-engine plane plus odd-engine planes (1, 3, 5), and a two-engine plane had no central nose. Ask Tony how the new family maps onto this.

## The hard requirement: each plane flies straight on its own

- Hands off, every plane must hold a straight line gliding and under power, at half and at 80% levers. A roll kick must die out, and the plane must not spiral into a turn under power.
- The reason: the spider is a quiet hand, not a pilot. Her pull is capped at 4% of a surface's travel (3° on a wing edge, 2.4° on the rudder), and 10% at full strength later. She only catches small errors that grow. So the plane itself must be stable.
- Why the old planes were deleted: in builds 76 to 79 they banked and turned under power. The middle box at 60% levers turned right round in the valley, and the spider's 3° could not stop it.

## Lessons measured in builds 70 to 79

- **The power-on spiral.** Gliding, every plane recovered from a roll kick. Under power, the twin and the boxes stayed banked and kept turning, worse at higher levers. The props pull twice the glide drag at full power (`liftOff` 2), so power effects are large. More dihedral helped: the old twin went from 13° to 22° of outer dihedral, the boxes from 8° to 13° and 18°. Smaller fins made it worse (wild roll swings).
- **The hamster's weight.** He weighs 1.5 g, and he sits at a side wheel while he winds. His weight rolls the plane, and in a climb it also yaws the plane toward him. The reactive trim now cancels both.
- **The planes are symmetric.** A mirrored crosswind and kicks each way gave mirrored answers. A steady one-sided turn comes from the critters or from power, not from the build.
- **A wing must sit over the straight part of the box.** A wing row over a tapering frame does not meet the box's frame corners, so it hangs loose.
- **The tail volume.** A short box with a long tail cone came out tail-heavy. The wing's place along the box sets the balance.
- **The frame readout on big planes** shows the long strut wobble as its lowest shapes, so its sag and glue numbers are not real bending yet.
- **Big planes and the frame rate.** The lattice keeps at most 320 panels (coarser panels on a big plane). The even wind field keeps a step at about 1.6 ms on the old big daddy.
- **The last family's numbers (build 78, for scale).** Little box: 81 g, span 1.19 m, glide 4.9, margin 17%. Middle box: 100 g, 1.56 m, 5.1, 20%. Big daddy: 143 g, 2.15 m, 5.4, 17%.
- **A coding lesson.** Twice a code edit put a `//` comment in the middle of a line, and the comment swallowed the code after it (once the props were not drawn at all). Put comments at the ends of lines only, and parse-check every build.

## What a plane must give the game

- **The build format.** A build is `{ sticks, skins, bands, blades }`. Each stick is `{ id, a, b, mirror }` with ends in meters: x to the right, y forward, z up. A stick may carry `hull`, `truss` or `brace`. Each skin is `{ id, sticks: [four stick ids] }`, a paper cell. A matchstick is 48 mm long (`PHYS.build.stick.length`).
- **Hulls and props.** A hull is a chain of hull-marked sticks. A prop sits at each hull's front, and the hamster's decks run along the hulls. The motor's band strands and prop size come from the plane's glide drag (`motorStrands`).
- **Controls.** `planeFromBuild` finds the trim edges in the paper: the wing tabs (`trimL`, `trimR`), the elevator (`elev`) and the rudder (`rudder`). Read `planeFromBuild` in `flight.js` for its rules, and make sure each new plane gives all four.
- **Gear.** Wire-and-wheel gear goes on the middle engine, spread wide. Without a middle engine, each prop gets wheels.
- **The live trims.** The reactive trim, the throttle trim's rudder limit and the spider all use `liveDerivs`: five times a second, the lattice works out how hard each control turns the plane at that moment. Nothing needs tuning per plane.

## The checks to run on each plane

- `findTrim(planeFromBuild(B))`: speed, glide, static margin, and whether the trim is stable.
- `worstCut`: the frame's worst cut load at 1 g.
- A hands-off roll kick (0.5 rad/s) gliding, at half levers and at 80% levers, with assists off: the bank 20 s later should be near 0.
- One outer prop idle with the trim on: the share of the rudder's reach it uses, and the turn.
- A river run with the spider and with the hamster, the manager and the trim on, through the bends: the farthest the plane goes from the valley's middle.
- The build page readout, and a look at the plane in a browser.

## Working agreements (Tony's rules)

- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics, not from lookup tables.
- Keep one path per behavior: remove duplicates rather than reconcile them.
- When a measurement conflicts with the plan, report it as a point to discuss. Do not rewrite the plan.
- When an instruction does not fit your reading, show how your reading drifted from his before you rebuild anything.
- Deliver builds as downloadable files. Put the report in the final reply text, short and plain: short literal words, simple tenses, active voice, no semicolons, lists for several items, American spelling.

## Open items after the planes

- The body math: about eight beam lines per structure with a flexing middle joint, stretch and compression limits, break dice weighted by each segment's load against its strength, and three outcomes (bends and holds, shears off, hangs by a thread). Too much speed breaks the wings off.
- The tree nip: a wing tip snaps at its weak point, and the spider reels it in while she trims that wing.
- The spider's skills (strength and wits), and the hamster's strength and stamina.
- The build mechanism pivot to a growth generator (anchor points, rays, a part-count slider), decided at build 71.
- The paper run's pickups and thermals, a city level, a weapon that can fail, and a flying wing challenge.
- `FBF_history_b70_b79.md` holds the full record of builds 70 to 79 and Tony's calls.

## Tony's calls at build 80

- Fix the planes (A): delete them all, and start as though we are about to build the first planes.
- The family: multiple tails, a center mass with windows, wings that grow with more engines as you go, and more tail.
- The new context wears an aircraft design enthusiast's hat.
