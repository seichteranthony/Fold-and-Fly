# FOLD → BUILD → FLY: handoff at build 91 — one airframe, with mass and balance as sums (additive step 1)

`fold-build-fly_b91.html` is the game. `fbf_sources_b91.zip` holds the sources. Build 90's handoff covers the tapered wings and the tail. Bump `BUILD` in `engine.js`, then run `python3 build.py b92` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 41/41).

## What build 91 changed (Tony's call 2A at build 87: the additive structure, step 1)

- **One airframe for the whole flight (flight.js: `P.o`, `P.c`; the state):**
  - A matchstick plane keeps one airframe from take-off to the end of the flight. Its origin `P.o` (in the build's coordinates) is the balance point it took off with. Every point of the plane (lattice, frame, props, gear, sticks) is kept from that origin, and a rebuilt plane keeps it too (`planeGen` with `from`).
  - The state's `p` and `v` are now the origin's place and speed (they were the balance point's). At take-off the two are the same point.
  - `P.c` is the balance point, from the origin. A break or a mend moves it on the airframe. The origin stays where it is.
  - The rename: the plane's `cg` field is now `o` in flight.js and ui.html. The mass result `M.cg` (the build's own balance point) keeps its name.
- **The mass sums (`buildMassGen`, `massTake`, `massApply`):**
  - Each stick, paper square and prop (with its wheel) keeps what it adds about the origin: its mass, its moment (mass times place), and its second moment (its own turning inertia plus mass times its distance squared).
  - The plane keeps the totals of its live parts (`P.ms.tot`). A part that is lost takes its share out at once (small breaks, staged breaks, paper bites). A part mended in place puts it back at once. The mass, the balance point and the turning inertia about it then follow from the totals. Nothing else is worked out again.
  - Before, the lost parts' mass stayed in the plane until the rebuild swapped in, about 1 s later, and then the plane jumped to the new balance point.
  - The sums are kept per part, with one total. A level of cells in between would buy nothing for mass: a break already touches each part it loses once. The cell tree matters for the lattice and the bending (steps 2 and 3).
- **The physics with the balance point off the origin (`step`, `contacts`, `gearContacts`, `birdStrike`, `energy`, `aeroAtC`):**
  - The air and the props push about the origin. That moment moves to the balance point: M about the balance point = M about the origin − c × F.
  - The balance point flies with the plane's whole mass, exactly as the plane's middle flew before. The plane turns about it. The origin then follows the airframe.
  - A knock (the ground, a tree, the gear, a bird) turns the plane about its balance point.
  - The trim, the static margin, the pitch share and the live control derivatives take their moments about the balance point. So a rebuilt plane trims about its true balance point.
  - The rudder linkage, the throttle trim's cap and the hamster's roll take their arms from the balance point.
  - With the balance point on the origin (every plane before damage), all of this gives the same numbers as build 90, bit for bit. Every test result is the same, except the big-break test's times (1.07 s against 1.08 s for the swap).
- **A prop on a hull that is cut away stops at once (`stagedBreak`):** frame 0 finds the hulls of the plane as it stands (`hullsOf`, the same rule the rebuild's `keepProps` uses). A prop whose hull's front is gone stops pulling, and its weight and its wheel's leave the sums. Before, it pulled on until the rebuild, about 1 s later.
- **A fix on the way (`keepProps`):** when a rebuild drops a prop (a band spar cut through, so the back half's new front grows no prop), its weight now leaves the sums too. Before, the rebuilt plane carried 2 g of prop and wheel at that new front.
- **Test 19 (new):** a 60-stick strike at the little box's left prop. At frame 0 the strike takes 9.1 g of 124 g out, the balance point moves 23 mm (16.3 mm right), and the roll inertia falls from 78.9 to 74.1 kg cm². The left prop goes with its hull and stops pulling at once. The rebuilt plane takes over with nothing moved: its balance point moves only as far as its speed takes it in that step, and its own sums, worked out from scratch, agree. A 2-stick bite takes 284 mg out at once, and the mend puts it back exactly.

## Measured at build 91

- **The tree strike on the big daddy (S3: 120 sticks at the left engine), node, rigid, at 80% levers, spider and assists off:**
  - Build 90: the mass stayed at 219.2 g until the swap. The plane rolled left at up to 8.5°/s, slowing to 1.3°/s (bank 4.9° by 1.3 s). At the swap (+1.31 s) the roll rate jumped to +9.2°/s.
  - Build 91: the mass drops to 201.8 g at once, and the balance point moves 36 mm toward the good wing. The plane rolls left harder at once (up to 16°/s, bank 16.6° at 1.4 s). At the swap (+1.28 s) the roll rate still jumps, from −8.4 to +2.5°/s.
  - That jump is the lattice, not the mass. At the swap's state, the air's roll moment about the balance point is 7.9 mN·m on the plane as it stood and 37.9 mN·m on the rebuilt plane. The plane as it stands keeps a lost square's lattice panels at their share of paper (25 panels here). The rebuilt plane lays its lattice out again over the paper that is left. Step 2 (the lattice's exact corrections) is the fix.
- **A damaged little box tumbling with no air for 3 s, through a break and a swap:** its balance point stays on the integrator's own parabola (0.00 mm off). Build 90 strayed 77 mm, because the state followed the old balance point until the swap, then jumped.
- **Frame 0 of a break (little box, median of 12):** a 4-stick break 0.17 ms (0.14 at build 90). A 60-stick break that cuts a hull 0.9 ms (0.7 at build 90): the hull check on the plane as it stands.
- **The step:** about 0.015 ms more (0.115 ms against 0.101 ms on the dart), for the balance point's terms.
- **In the browser:** the S3 bench on the big daddy runs with no page errors. The plane loses its left wing, and the camera glides to the new middle.

## Next

- Tony's call in the build 91 report: what comes next.
  - A) Additive step 2: the lattice's solved form, with exact corrections for lost or mended panels, so the plane as it stands flies on the same lift as the plane rebuilt from it, and the swap stops jumping. (Recommended.)
  - B) Tony's call 1A at build 87: the warm-up on the runway.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
