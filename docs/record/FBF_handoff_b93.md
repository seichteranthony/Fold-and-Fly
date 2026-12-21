# FOLD → BUILD → FLY: handoff at build 93 — after a rebuild, the tabs walk to the new trim

`fold-build-fly_b93.html` is the game. `fbf_sources_b93.zip` holds the sources. Build 92's handoff covers the lattice's exact corrections and the three jumps after a big break. Bump `BUILD` in `engine.js`, then run `python3 build.py b94` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 43/43).

## What build 93 changed (Tony's call B at build 92)

- **The walk to a new trim (flight.js: `retrim`, `trimWalk`, `trimStep`):**
  - After a rebuild, a trim job finds the trim of the plane as it now stands, and `retrim` hands it to the tabs.
  - Before, each released tab's bend jumped to the new trim in one step.
  - Now each tab keeps its bend, and the bend walks to the new trim at 20°/s while the tab is released. `trimWalk` does this every step, before the step reads the tabs.
  - A tab in the pilot's hands waits. Once let go, the usual release rule acts first (a bend toward the trim stays, up to it), and then the walk goes on.
- **One rule for how the trim moves a tab (`trimStep`):** 20°/s is the rate the loose-part trim has used since build 46. Both trims now take their step from `trimStep`, so the number lives in one place. There is no new number and no new setting. The loose-part trim gives the same results as before, bit for bit.
- **The walk goal (`walk` on each tab, null when there is none):** a swap carries it on. A loose part's zone tab stays with the loose-part trim and does not walk.
- **Test 21 (new), on the little box:** after test 19's strike, the new trim lands at +1.14 s, up to 0.99° from the bends. No bend moves faster than 20.0°/s, the retrim's own step included. The released tabs reach the new trim exactly at +1.18 s. The left tab, held from the strike on, waits, and then reaches its trim exactly at +1.23 s, after the pilot lets go.
- Nothing else changed. The suites differ from build 92 only in their times and the new test.

## Measured at build 93

- **The tree strike on the big daddy (S3: 120 sticks at the left engine), node, 80% levers, the bending on (as the game flies it):**
  - Spider and assists off: the retrim lands 0.075 s after the swap, with the new trim 8.8° from the wing tabs' bends (trimL −8.82°, trimR +8.81°).
    - Build 92: in that step, the roll moment about the balance point jumped by 191 mN·m, and the roll rate went from 11.5 to 21.0°/s within 0.05 s.
    - Build 93: in that step, the roll moment moves by 4.0 mN·m (one step of the walk). The roll rate goes 11.5, 12.7, 13.0, 12.8°/s, 0.05 s apart. The tabs reach the new trim 0.43 s after the retrim.
  - Spider and assists on: the retrim's step moves the roll moment by 3.3 mN·m (157 mN·m at build 92).
- **The two other jumps from build 92's report stay.** They are step 3's work:
  - At the swap, the frame stops bending and flies stiff until a job works out its new shapes: +295 mN·m of roll (spider off).
  - About 4 s after the swap, the frame bends again all in one step (roll −69, yaw +85 mN·m, spider off), and the glue joints near the damage give way.
- **In the browser:** the S3 bench on the big daddy (spider and assists on) runs with no page errors, with the same events as build 92. In the game's own loop, with time slowed to 0.15, the wing tabs walk at 20.0°/s of flight time through three retrims in 0.6 s (the spider's mends rebuild the plane twice more). No sample shows a faster move.

## Next

- Step 3 of the plan: the bending of each cell as its own model, changed at a break. The frame then bends on through a break, on the damaged frame's shapes. No stiff spell, no jump at the swap or when the frame bends again, and a weak joint gives way at the strike, not 4 s later.
- Notes for when the rebuilt plane keeps the airframe's lattice (a later step), from build 92:
  - The rebuilt plane keeps the airframe's lattice, its LU and its columns. The swap then changes nothing in the air, and a rebuild no longer meshes or factors the lattice.
  - The fills move to arrays on each plane (not the panel objects the planes share). The coverage reference is the airframe's.
  - `frameOfGen` maps panels to the frame through the lattice's surfaces and cell ids.
  - A fold that changes the shape still needs a new mesh.
  - The tabs on a cut wing: Tony's calls at builds 46 and 49 (a control surface is any trailing edge, and the paper bends on the outer half of the edge) settle it. The tab goes to the outer half of the trailing edge that is left, as the rebuild does today. The airframe lattice then needs a hinge line along every wing trailing edge, so any stretch of the edge can carry a tab.
  - The panels with some paper left keep their share of the flow. A new mesh fits the paper that is left a little better (build 92's S3 gaps: about 1% of the lift).
- Later: steps 4 to 6, the warm-up on the runway (call 1A at build 87), the exaggerated ripple, hero shots, GPU work, sound.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
