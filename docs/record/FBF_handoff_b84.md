# FOLD → BUILD → FLY: handoff at build 84 — perf step P1: cells carry the plane on the GPU

`fold-build-fly_b84.html` is the game. `fbf_sources_b84.zip` holds the sources (earlier handoffs stay beside this one). Bump `BUILD` in `engine.js`, then run `python3 build.py b85` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 36/36). The perf spec is Tony's `Airship_Perf_Spec_v1_0`, followed step by step.

## What build 84 changed

- **WebGL2 for the flight view (Tony's call 2A).** The old GLSL 1.00 shaders run unchanged. The new skinned programs use GLSL 3.00 and float textures. The build page's own 3D view stays on WebGL1 (it retires with the stick builder).
- **The cells (`CELL`, `cellTree`, `cellModes`, `cellWrite`, `cellPose` in flight.js), with Tony's call on grouping:** "some of the cells should bound groups of other cells, to give us an overall structural cohesivity, while allowing localized events and proper dynamic breakages from local over-stress."
  - A segment is one connected piece of one part (a wing, a boom, a fin). Each segment splits at the median along its longest spread until a leaf holds at most 12 sticks (`CELL.leaf`).
  - Every node bounds its two children (a box). The sticks sit in tree order, so every node owns one contiguous run of sticks.
  - Each joint belongs to one leaf: the one that holds most of its sticks.
  - A bond joins two leaves where sticks of one end on joints of the other. Its size is the count of those stick ends.
  - Each leaf's rigid share of each bending shape is worked out once. So a pose costs 6 numbers a leaf a shape, and no joint is touched. A loose part's swing turns the leaves wholly inside it, and a leaf across its hinge is fitted again to its joints.
  - Everything is in typed arrays.
- **The skin (`tabRots`, `skinBuild`, `skinUpdate`, `skinDraw`, `skinInk` in ui.html):**
  - The sticks with their heads, the paper and the paper's ink are built once into static buffers, in body coordinates.
  - Each corner names a bone: the leaf of its joint. A control's paper names a control bone: its leaf, then the control's swing about its hinge.
  - Each frame only the bones (12 numbers each) and each face's crease (2 numbers) go to the GPU, as float textures. The skinned programs also draw the plane in the bird camera.
- **Removed (one path):** `flexNow`, `bendV`, `stickPrisms` and `FL.stickTris`, the per-frame CPU bending of every stick and face. The paper dart keeps its few faces on the CPU path. `paperLayers` (the spider's shadow) counts layers on the unbent faces.
- **Perf:** the overlay and the bench summary show the plane's CPU share of each frame (`plane`).
- **Test 14:** the tree holds every stick once in leaves of at most 12, every parent bounds its children, and as the frame bends the leaves place each joint near its own shifted place.

## Measured at build 84

S1 on the little box, headless Chrome with a software GPU (480 by 360). The frame time there is the software GPU, so only the JS times compare:

| | build 83 | build 84 |
|---|---|---|
| JS render phase a frame | 35.7 ms | 3.2 ms |
| Whole loop a frame (physics included) | 42.4 ms | 9.2 ms |
| The plane's CPU share | not timed | 1.1 ms |
| Vertices drawn | 507,000 | 507,000 |

The cells on each plane (in node):

| plane | sticks | leaf cells | nodes | segments | bonds | tree built | joints moved / placed within |
|---|---|---|---|---|---|---|---|
| one prop | 676 | 86 | 163 | 10 | 159 | 6 ms | 3.6 / 0.27 mm |
| little box | 1042 | 139 | 265 | 14 | 301 | 7 ms | 5.1 / 0.40 mm |
| middle box | 1217 | 140 | 266 | 15 | 301 | 12 ms | 4.7 / 0.52 mm |
| four props | 1433 | 176 | 336 | 17 | 358 | 17 ms | 18 / 0.55 mm |
| big daddy | 1815 | 228 | 437 | 20 | 514 | 11 ms | 70 / 2.1 mm |

- A pose costs 0.03 to 0.2 ms.
- After a 120-stick strike on the big daddy, the skin rebuilds with no errors. The stall after a break is still there (2.1 s in the browser): the plane rebuild and the trim, for P2 and P3.

## Corrections to build 83's notes

- The game has no pixel readback. The "GPU stall due to ReadPixels" message came from the headless browser's software compositor.
- The second draw of the scene is the bird camera's window (build 67), drawn from the same static buffers. It costs GPU time only. It stays: it is a feature.

## Not yet in P1

- The physics still keeps sticks as objects (the aero stick drag, the cuts). Their move to typed arrays comes with P2 and P3, where the bonds take over the breaks.
- The spec's pre-break tell (strain bends the sticks and shifts their tint) waits for the bond loads.

## Tony's calls at build 84

- Splits (the spec's open question): both kinda. A near-middle split can merge again: both halves try to trim, and the spider reels them in. A stick or a bird can cut the plane, and the parts at the impact are lost, not always a whole half. The crew jump to the side with the most engines and make it. He had the idea when the planes had much less dihedral.
- WebGL2 for the flight view.
- Cells bound groups of cells: overall cohesion, with local events and breaks from local overload.

## Next

- P2: the micro-break path, on the bonds (a broken stick skips the chunk search when its leaf stays held by at least two others).
- P3: the job scheduler and staged damage (the incremental mass, a warm-started trim, the static buffers patched instead of rebuilt).
- P4: chunks, with Tony's split call: the halves fly and trim, the spider reels one back, the crew jump.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
