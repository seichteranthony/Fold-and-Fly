# FOLD → BUILD → FLY: handoff at build 92 — a lattice panel with no paper left leaves the solve (additive step 2)

`fold-build-fly_b92.html` is the game. `fbf_sources_b92.zip` holds the sources. Build 91's handoff covers the one airframe and the mass sums. Bump `BUILD` in `engine.js`, then run `python3 build.py b93` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 42/42).

## What build 92 changed (Tony's call A at build 91: additive step 2)

- **A lattice panel with no paper left leaves the solve, exactly (flight.js: `deadPanels`, `deadSolve`, `refill`, `aero`):**
  - Before, such a panel stayed in the solve. The solve still gave it the circulation of whole paper, and that circulation still turned the air at the live panels around it. Only the panel's own push was left out.
  - Now the panels with no paper left (the dead set D) leave the solve. The live panels meet their flow condition, and the dead panels hold no flow. This is the exact answer for the lattice with those panels taken out.
  - Nothing is solved again from scratch. The lattice keeps its LU factors. Each panel has a column in the solved form (the inverse of the influence matrix), and one solve with the kept factors gives it. The column is worked out the first time its panel loses its last paper, and the lattice keeps it (`model.S`).
  - Each step: the usual solve, with no flow asked of the dead panels (y). Then a small fix: G_L = y_L − S_LD S_DD⁻¹ y_D, and G_D = 0. Only S_DD (D by D) is factored, and only when D changes.
  - `refill` notes when a panel loses its last paper or gets some back. Only then does `deadPanels` work out D again.
  - A panel with some paper left keeps its share of the flow, as before. A panel that the mesh made with no paper under it (one on each fin) stays in the solve, as on a rebuilt plane.
  - Every lattice solve goes through `aero`, so the flight, the trims and the control derivatives all see the same lattice.
  - With no paper lost, every result is the same as build 91, bit for bit. The suites differ from build 91 only in their times.
- **Test 20 (new), on the little box:**
  - A 4-stick nibble at the left tip takes the last paper from 13 of 300 lattice panels, with no rebuild. The live panels meet their flow condition to 4e-14 of the largest flow asked (A G from the kept factors), and the dead panels hold no flow.
  - The mend puts the solve back bit for bit.
  - Test 19's strike (60 sticks at the left prop) takes the last paper from 7 panels. At the swap, one flight state, the air's roll moment about the balance point is −0.2 mN·m on the plane as it stood and −2.8 mN·m on the rebuilt plane. With the dead panels kept in the solve (the build 91 way), it is −22.7 mN·m.

## Measured at build 92

- **The tree strike on the big daddy (S3: 120 sticks at the left engine), node, 80% levers, spider and assists off, the frame flexing as the game flies it:**
  - 13 lattice panels lose their last paper, and 12 keep some.
  - The plane gets three kicks after the strike. Each one is the change in the air's moment about the balance point, at one flight state (pitch, roll, yaw, in mN·m):
    - +1.28 s, the swap: the frame stops bending, and it flies stiff until a job works out its new shapes. Roll +295 (build 91: +240). The bending's share is 286 (build 91: 194). The lattice's share is 9 (build 91: 46).
    - +1.36 s, the retrim: the released tabs jump to the new trim at once (`retrim`: trimL −8.8°, trimR +8.8°). Roll +191 (build 91: +200).
    - +5.36 s, the frame bends again, in its full bent shape at once: pitch +59, roll −73, yaw +88 (build 91: +60, −66, +83). Glue joints near the damage then carry 4.4 times what they hold, and within 0.16 s the outer left wing falls off (150 sticks). Build 91 does the same.
  - With the spider and assists on (the game's default), the same strike: the swap gives roll +226 mN·m, and the retrim +157 mN·m.
  - Before the swap, the plane as it stands bends on the shapes of the frame it took off with, so the dead sticks still carry their share in those shapes. Just before the swap, the bent plane's roll moment is 16 mN·m. The same plane stiff gives 303 mN·m, and the rebuilt plane stiff gives 311 mN·m.
- **The lattice alone (the same strike, the frame stiff, every tab held):**
  - At the swap, one flight state, three lattices (moments about the balance point):

    | lattice | lift (mN) | side force (mN) | pitch (mN·m) | roll (mN·m) | yaw (mN·m) |
    |---|---|---|---|---|---|
    | dead panels kept (build 91) | 1883 | −121 | 3.3 | −20.6 | −80.6 |
    | dead panels out (build 92) | 1900 | −108 | −4.7 | 7.1 | −86.4 |
    | the rebuilt plane | 1878 | −134 | −14.9 | 7.2 | −80.5 |

  - The roll now matches, and the pitch gap halves. The lift, side force and yaw gaps grow a little. Those gaps come from the 12 panels with some paper left (a share of the flow, not an exact answer) and from the rebuilt plane's new mesh, which lays its panels over the paper that is left.
  - The spin's kink at the swap (the change in angular acceleration across the swap's step): build 91 roll +54°/s², pitch −36°/s², yaw +0.5°/s². Build 92 roll −0.4°/s², pitch −21°/s², yaw +6°/s².
- **A correction to build 91's handoff:** it put the roll jump at the swap on the lattice. That check flew the frame stiff, and it did not split out the retrim. The lattice's share was real, but small. The jump comes from the frame that goes stiff at the swap, and from the retrim.
- **The little box, test 19's strike (assists on):**
  - The lattice alone, at the swap: lift 1136 mN as it stood, 1113 mN rebuilt (1057 mN with the dead panels kept). Roll as in test 20.
  - The frame flexing (the same strike after 2 s of flight): just before the swap, the roll moment is −0.1 mN·m bent, 7.1 mN·m stiff, and 4.6 mN·m on the rebuilt plane stiff. The little box bends far less than the big daddy.
- **Frame 0 of a break (little box, median of 12):**
  - A 4-stick nibble at the tip (13 panels die): 2.3 ms (build 91: 0.19 ms).
  - A 60-stick strike at the left prop (7 panels die): 2.2 ms (build 91: 1.45 ms).
  - Each new dead panel costs one solve for its column: about 0.11 ms at 300 panels. A panel pays it once per lattice. A rebuilt plane has a new lattice, so it starts with no columns.
- **The step:** the fix adds N·k multiply-adds (about 4,000 for 13 dead panels), beside the solve's N² (90,000).
- **In the browser:** the S3 bench on the big daddy (spider and assists on) runs with no page errors, with the same events as build 91: the frame shears 0.1 s after the strike, and the loose part tears away at 0.6 s (151 sticks).

## Next

- Tony's call in the build 92 report, the retrim:
  - A) The released tabs jump to the new trim at once (as now).
  - B) They walk to it at 20°/s, the rate the loose-part trim already uses (no new number). (Recommended.)
- Then step 3 of the plan: the bending of each cell as its own model, changed at a break. The frame then bends on through a break, on the damaged frame's shapes. No stiff spell, no kick at the swap or when the frame bends again, and a weak joint gives way at the strike, not 4 s later.
- Notes for when the rebuilt plane keeps the airframe's lattice (a later step):
  - The rebuilt plane keeps the airframe's lattice, its LU and its columns. The swap then changes nothing in the air, and a rebuild no longer meshes or factors the lattice.
  - The fills move to arrays on each plane (not the panel objects the planes share). The coverage reference is the airframe's.
  - `frameOfGen` maps panels to the frame through the lattice's surfaces and cell ids.
  - A fold that changes the shape still needs a new mesh.
  - The tabs on a cut wing: Tony's calls at builds 46 and 49 (a control surface is any trailing edge, and the paper bends on the outer half of the edge) settle it. The tab goes to the outer half of the trailing edge that is left, as the rebuild does today. The airframe lattice then needs a hinge line along every wing trailing edge, so any stretch of the edge can carry a tab.
  - The panels with some paper left keep their share of the flow. A new mesh fits the paper that is left a little better (the S3 gaps above: about 1% of the lift).
- Later: steps 4 to 6, the warm-up on the runway (call 1A at build 87), the exaggerated ripple, hero shots, GPU work, sound.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
