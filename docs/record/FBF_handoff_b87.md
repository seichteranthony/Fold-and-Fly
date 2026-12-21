# FOLD → BUILD → FLY: handoff at build 87 — the camera holds onto the airframe

`fold-build-fly_b87.html` is the game. `fbf_sources_b87.zip` holds the sources. Build 86's handoff covers the jobs and staged damage, and stays beside this one. Bump `BUILD` in `engine.js`, then run `python3 build.py b88` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 38/38).

## What build 87 changed

- **The jumping view during repairs (Tony's report):** the camera hung on the plane's balance point, the origin of the body frame. Every rebuild after a break or a repair batch moves that point, and the view jumped with it in one frame: 31 and 77 mm at the S3 strike's two rebuilds, 3 to 8 mm at each repair batch, 40 mm when a big part came back.
- **The fix (ui.html `flyCamera`, `FL.camOff`, `FL.camCg`):** when the balance point moves, the camera's anchor keeps its place on the airframe, then glides to the new middle with a 0.6 s time constant (a play-feel number, chosen). The same test now shows the anchor moving a few mm a frame on the airframe at a rebuild, where it jumped before.
- Seen, not changed: the camera backs far off when the plane banks past about 60 degrees or turns over. Build 86 does the same.

## Tony's calls at build 87

- Call 1 (first-time compiles): A, a warm-up on the runway. It waits until the additive break path is in, so it rehearses the code that stays.
- Call 2 became a correction of the reading. The structure is additive: each cell keeps its solved model, and each parent sums its children. A change touches one cell and its chain. A lost wing drops out of the top sum with no recalculation. Repairs are one part per operation, and the plane is always being built. The GPU may do parallel matrix work a frame or two late, with lower fidelity until the semi-static models are back.
- Growth: one part per second once the grower can add one part at a time. It cannot yet (it makes the five stages), so growth waits.
- The pivot: the game is secretly a crash simulator. Time slows more for each stick broken in the last 10 s, and the biggest crashes go slowest. The structure's ripple shows exaggerated. Hero shots on impacts. Several enemy attacks trigger slow motion. Slow motion gives the player time for an epic save of a cut wing. The final boss is an eagle with a samurai sword.
- The failed test: a tree fork should cut off both wings and the outer engines while the middle flies on. The spider should catch one, and time should slow for the impact.
- Sound, later: slow-motion audio that deepens and crunches as time slows.

## Next

- Tony's two calls in the build 87 report: the slow-motion curve, and the order of the work.
- The plan: one airframe frame for the whole flight, mass and balance as sums up the cell tree, the lattice's solved form with exact corrections for lost or mended panels, each cell's solved bending model combined up the tree, one-part repairs, cut-through by hard obstacles, chunks, slow motion, the warm-up.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
