# FOLD → BUILD → FLY: handoff at build 82 — stronger grown planes

`fold-build-fly_b82.html` is the game. `fbf_sources_b82.zip` holds the sources (build 81's handoff is kept beside this one). To build, bump `BUILD` at the top of `engine.js`, then run `python3 build.py b83` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 34/34 at build 82). `node tools/probe_grown.js [stage]` runs the plane checks.

## What build 82 changed (Tony: the planes fell apart; beef them up, bands to fly on from half charge, the manager at 50 and 75, fly down one prop, take off and land, start on the runway)

- **Why they fell apart:** the game flies with the frame flexing, and the checks had flown it rigid. In flex, the booms (a flat Warren) twisted and bent under the tail's load, the tail's angle changed, and the planes dived (75° on the little box). The big daddy's pylon and long struts (single chains of sticks) wobbled until glue joints gave way within a second of launch. A one-spar wing was soft in twist.
- **The structure (in `growBuild`):**
  - Booms, nacelles, the keel and the pylon are triangle trusses, 47.5 mm sides, papered on all three faces. Shallower ones bent and swung the tail, so the elevator lost its grip.
  - Two Warren spars, 40 mm deep, under the wing's quarter- and three-quarter-chord lines, tied through the box at its middle row. They replace the long outer struts. A short strut runs from the box floor to each boom.
  - Worst cut at 1 g: 1 to 18% (the planes hold 5 to 17 g). No glue joint gives way in the flexing checks.
- **A fix in the spar code:** each panel's rise is taken going outward on either side. Before, the left spar's joints sat on the wrong side, the plane was 1 mm lopsided, and the pin finder lost a tail pin, so the one-prop plane tipped over at rest.
- **The gear (in `planeFromBuild`):** the wheels hang low enough that the plane sits at its own glide attitude, so the wing meets the air on the roll as in flight. All five lift off hands off within 5.5 to 7.2 m of the strip. Before, the nose-wheel planes sat at 4° and never lifted off.
- **The motor (`motorFor`, `PHYS.motor.oneDown` 1.5):** strands enough to pull liftOff times the glide's drag, and to hold 1.5 times level flight's drag on every prop but one at half charge (the governor still reaches full speed there).
- **Bands that last (`bandsNeeded`, `P.motor.need`, `PHYS.hamster.keepUp` 1.2):** the bands a prop needs so the hamster's winding (2% of a full motor a second) outpaces level flight's power by 20%. The wind page opens at that number, as the stock allows, and shows it.
- **The manager (`manage`, `PHYS.hamster.windAt` 0.5, `topUp` 0.75, `even` 0.1):** a prop goes down to be wound at half charge. While every prop is within 10% of the rest, the emptiest is topped up from three quarters, so they fall out of step (an alternating cascade).
- **The start (`startOnRunway`):** the match flight starts at rest on the strip, on its wheels and pins, the props held.
- **The little box:** 25° then 45° of dihedral and an 11-cell tail arm, for spiral margin with its stronger motors.

## Measured at build 82 (hands off, assists off, still air unless named)

| stage | sticks | mass | speed | glide | margin | worst cut | bands a prop | bank 20 s after 10°: glide / 50% / 80% | one prop down at half charge, full levers, trim on | take-off, hands off |
|---|---|---|---|---|---|---|---|---|---|---|
| one prop | 676 | 75 g | 3.5 m/s | 4.6 | 21% | 1% | 141 | 0.0 / 0.0 / 0.0 | - | 7.0 m |
| little box | 1042 | 113 g | 4.4 m/s | 3.2 | 17% | 6% | 355 | 0.0 / 0.0 / 0.3 | -0.10 m/s, turns 94° in 10 s | 5.5 m |
| middle box | 1217 | 134 g | 4.4 m/s | 3.2 | 16% | 13% | 421 | 0.0 / 0.0 / 0.7 | +0.23 m/s, turns 47° | 6.6 m |
| four props | 1433 | 159 g | 4.4 m/s | 3.2 | 11% | 9% | 414 | 0.0 / 0.0 / 0.0 | +0.12 m/s, turns 118° (rudder at its stop) | 6.7 m |
| big daddy | 1815 | 198 g | 4.4 m/s | 3.1 | 16% | 18% | 610 | 0.0 / 0.0 / 0.0 | +0.35 m/s, turns 122° (rudder at its stop) | 7.2 m |

- **Landing** (frame flexing, power off onto the flat floor): the one-prop plane, the little box and the middle box touch down at about 4.8 m/s and fly on. Each loses one blade or one stick: the glide is steep (about 17°), so the nose is 10° low at touchdown and a prop tip meets the ground. A simple flare test did not change it.
- **The cost:** the planes are 40 to 60% heavier than at build 81, and the box planes glide about 3.2 (4.3 to 4.9 at build 81).
- **One prop down:** the reactive trim holds the wings level with a sideslip, and the side force turns the plane. A pilot banks a few degrees into the good props.

## Next

1. The autopilot (Tony's call 2A): it holds level flight with the elevator for any lever between the trim's and full, gives a slight rise at full, and opens each prop's lever as its own band weakens. The trim keeps only its cap.
2. One prop down: the track (asked).
3. Growth in flight: the spider takes the box to make each new engine, and the crew move to the new box.
4. Bring the parked tests back onto the grown planes. Watch the manager's cascade in a long flight.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics, not from lookup tables.
- Keep one path per behavior. When a measurement conflicts with the plan, report it as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
