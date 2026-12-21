# FOLD → BUILD → FLY: handoff at build 94 — the frame bends on through a rebuild and while a part hangs loose

`fold-build-fly_b94.html` is the game. `fbf_sources_b94.zip` holds the sources. Build 93's handoff covers the walk to a new trim. Tests: `node run_tests.js` (fold 17/17, flight 44/44).

Build 94 is the last build on the old structure model (a rigid body that wobbles in 8 shapes of the whole frame, with cut lines and rebuild jobs). Tony's call at build 94 replaces that model with a live structure (see Next).

## What build 94 changed (step 3 of the plan, as far as the old model goes)

- **The frame never flies stiff after a break (flight.js: `carryGen`, `carryTo`, `adoptShapes`, `ownShapes`, `swapPlane`, `shearCut`, `step`):**
  - Before, the frame stopped bending at every rebuild and while any part hung loose, and flew stiff until a job had worked out new shapes. Then it took its full bent shape in one step.
  - At a rebuild, the rebuilt plane's joints are the airframe's joints that are left, at the same places. The rebuild job carries the shapes the frame bends in over to them, and the new plane takes them over at the swap. A shape that keeps less than half its moving mass on the joints that are left goes with the parts that are gone. The rest are scaled to the mass that is left, and their amounts with them, so every joint keeps its shift.
  - Then a job works out the rebuilt frame's own shapes (`ownShapes`). They take the frame's shift and speed as they are: each shape's share of the shift, in the mass's measure (`adoptShapes`).
  - While a part hangs loose, the frame bends on and the part moves on its own hinge, in the same step (before, the step ran one or the other). At the shear, a job carries the shapes over without the part, ahead of every other job, and then a job works out the frame's own shapes without the part. A job's shapes for a set of loose parts that has changed are worked out again (`foldsOut`, `sameOut`).
- **The shapes job sees the frame as it stands (`frameLive`, `frameMass`):** a dead stick, a dead paper loop, a dead prop and a loose part are not in the shapes. A joint with nothing left on it holds still, out of every shape.
- **One function for what the shapes do to the panels, props and glued ends (`modalShapesGen`):** the shapes job and the carry both use it. It yields a shape at a time. The undamaged shapes are the same as build 93, bit for bit.
- **No new long slices:** the carries run in jobs, a shape a slice. The shear's frame would have taken about 14 ms with its carry done at once.
- **Tests:**
  - Test 22 (new), on the little box: test 19's strike with the frame bending. It bends at every step. The swap carries 8 of 8 shapes and moves a joint 0.14 mm (an ordinary step before it moves one up to 0.70 mm). The rebuilt frame's own shapes come 2.0 s after the swap and hold 98.6% of the shift. Then a wing cut shears (107 sticks hang on the hinge): the frame bends at every step, its shapes leave the part out 0.025 s after the shear, and the part moves on its own hinge (the air presses it shut).
  - Test 16 now reads "its own bending shapes take over at", where it read "bends again from".

## Measured at build 94

- **The tree strike on the big daddy (S3), in the browser, spider and assists on, with the game's slow motion:** the frame bends at every sample. The swap at 20.12 s carries its shapes. The shear at 20.13 s: the carried shapes leave the part out at 20.14 s, and the frame's own shapes without the part come at 20.27 s. Two more swaps carry the shapes, and the frame's own shapes come at 20.88 s. Build 93 flew stiff from 20.06 to 20.93 s.
- **The same strike in node, spider and assists off (a test's jobs get 4 slices a step, so they take longer than in the game):**
  - The swap: roll jump 11 mN·m (build 93: 213, the frame went stiff).
  - The frame's own shapes come 4 s after the swap, with a roll jump of 124 mN·m: until then the frame bent in its undamaged shapes. Build 93's restart there was −69 roll, +85 yaw.
  - Then the glue near the damage gives way, and the outer left wing falls off, as at build 93.
- **Job slices after a big break (node, 3 runs each):** the longest are the trim's (up to 17 ms on the big daddy) and the shapes job's (up to 11 ms), as at build 93. One slice in 100 runs past 3 ms.

## Tony's calls at build 94

- The plane hit trees rigidly in build 93 and did not crumple. The cause: the old model can only wobble in 8 shapes of the whole frame and break along cut lines drawn before the flight. Its updates cannot become local: a cell's own solved model costs as much as the whole frame on these planes, and a local patch cannot find the new floppy shapes a big break makes.
- **Call A: the live structure is the one model of the frame.** Every joint is a point mass, every stick a stiff link with glued ends that bend and break, every paper square a pair of ties that tear. A break is a link removed, a repair or a grown square a link added. The time dilation sets the solver's effort.
- **24 fps is the floor on mobile.** This is more strategy than shooter or sim. Smooth frame delivery matters most: hitches stand out.

## Next

- Tony's call in the build 94 report: start from a naked spec and a new skeleton, or replace the core inside this code.
- A rough prototype of the live structure (build 94 session): the big daddy as 983 point masses and about 10,500 links cost 8.3 ms a step with 8 solver passes, in plain JavaScript. Its wreck was not right yet (too soft far from the hit, no crumple at it).

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
