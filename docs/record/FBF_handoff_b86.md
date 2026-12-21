# FOLD → BUILD → FLY: handoff at build 86 — perf step P3: jobs and staged damage

`fold-build-fly_b86.html` is the game. `fbf_sources_b86.zip` holds the sources (earlier handoffs stay beside this one). Bump `BUILD` in `engine.js`, then run `python3 build.py b87` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 38/38). The perf spec is Tony's `Airship_Perf_Spec_v1_0`, followed step by step.

## What build 86 changed

- **Jobs (flight.js `drain`, `addJob`, `hasJob`, `dropJobs`, `runJobs`):**
  - Work too big for one frame is a generator that yields between slices. `drain()` runs one to its end at once, so the same code serves the tests, the build view and the jobs (one path).
  - The game runs the jobs once a frame, after the physics, on the spec's budget: 2 ms, 3 ms after a frame under 10 ms, 1 ms after a frame over 16 ms (ui.html `flyLoop`, `FL.loopMs`). The drawing's job runs first, then the sim's.
  - With no clock (node, tests), each step runs `JOB_SLICES` (4) slices, so a test plays out the same on any machine. `sim.wallJobs` switches the game to the clock.
  - `sim.jobLog` keeps each finished job: its time, its slices, its longest slice and the label where that slice ended (the spec: log a slice over 1 ms, for splitting). The perf overlay shows "jobs max" and the jobs in the works.
- **Staged damage (`removeSticks`, `stagedBreak`, `rebuildLater`, `swapPlane`, `retrim`, `flexLater`, `warmTrimGen`):**
  - A small break that cuts nothing loose takes the build 85 path. Any other break is staged.
  - Frame 0: the broken sticks go dead. A union-find over the joints, through the live sticks, finds the pieces. The plane flies on as its biggest piece that keeps a hull stick (`P.hullStick`). Every other piece and all paper on dead sticks go dead at once, the lattice fill drops, and loose parts update. 1.9 ms on the big daddy.
  - A rebuild job then builds the live plane (`planeGen` with `from`: the props, motor and bare-frame glide carry over, so a prop keeps its size), its props as built, and its cuts.
  - The swap moves the plane to the new balance point with the same speed and spin, and the tabs as set. Breaks that came while the job ran carry over (quiet: no debris, stock or flash again), and so do prop blades.
  - Then a trim job: one Newton solve from the old trim (`warmTrimGen`), else the full search. Then a modes job. The frame flies stiff until the modes are in, and starts at its shape under its present load (`flex.settle`), so it does not ring.
  - A mend batch by the spider rebuilds the same way. While a rebuild runs, she starts no task and finishes none.
  - A prop blade lost or fitted, and a bird's nibble of paper, now change the plane as it stands (`setBlades`, `paperBreak`): no rebuild.
  - A shear hands the frame's bending over to the loose part's swing at once (the rebuild no longer comes 0.25 s later).
- **Sliced work** (generators, each with its sync wrapper): the LU factor, the lattice build and mesh, the bare-frame glide, the Newton trim, the trim search, the pitch share, the band factor and solve, the modes and their small eigen solve, the mass, cells and stick drag, the frame, the plane, the damage maps, the cell tree and the cuts. In ui.html: the faces, the crease map and the GPU skin with its upload (`flyGeomGen`, `creaseMapGen`, `skinBuildGen`).
- **Speedups on the way** (same results to the last bit, but for the modes, which differ by 1e-14):
  - `skinCorners` finds sticks by id through a map kept with the build (`stickMap`). `planeFromBuild` went from 184 to 87 ms on the big daddy.
  - The frame, the hulls and the spider's plan find joints and stick ends through a grid (`frameOfGen`, `hullsOf`, `endsAt`). The spider's plan went from 8 to 10 ms to 2 ms.
  - The band factor and solve work only each row's own reach (its envelope). The modes went from 1,077 to about 450 ms.
  - The cuts make each stick end's key once (`cutsGen`): 1,228 to 20 ms.
  - The paper map keys its grid by numbers.
- **Shapes for the compiled code:** every panel and model has all its fields from the start. The fill and control fields are written once at creation. The sim has its job fields from the start. The aero keeps the control turns in a `Map`, the controls are a plain table, and a loose zone's control has the common shape. The bending frame's air has the same shape as a loose part's. Each of these threw the compiled lattice code away mid-flight, and steps ran up to ten times slower for a while.
- **Older bugs fixed on the way:**
  - The faces copied for the GPU skin lost their paper square id, so lost paper stayed drawn (build 85).
  - A nibble, and a prop blade snap, rebuilt the plane from its full build, so dead sticks came back.
  - The spider's repair batch kept sticks that broke after she made it, and brought them back at the next mend.
  - With a shear's copy of the plane, the loose part did not swing in the drawing, and the UI rebuilt the whole drawing.
  - A frame that bent again started unloaded and rang.
- **The GPU side (ui.html):** each corner's bone sits in a buffer of its own, so a break of any size is one small upload. The old skin draws on about its old balance point until the new skin is built. A staged break gets a 60 ms hit-stop and the camera nudge.
- **The bench:** the jobs column replaces the rebuilds column. `worstFrameAfter` runs from the hit until the jobs are done and a second after, and the summary gives `jobsDoneAfter` and the job log.
- **Test 16:** a 60-stick strike on the little box goes dead in place at once, and the jobs rebuild, trim and bend the plane, with the props the same size.

## Measured at build 86

- Node, big daddy, S3 (the 120 sticks nearest the left engine):
  - Frame 0: 1.9 ms (the spec: at most 4 ms).
  - The rebuild: 70 to 110 ms of work in about 600 slices. The trim: about 35 ms (near the old trim). The modes: about 330 ms in about 1,660 slices.
  - At 2 ms a frame: the swap about 0.5 s after the strike, the trim at 0.7 s, the bending at about 3 s.
  - Frames of two steps and the jobs, with no drawing: median 4.0 ms, p99 13.2 ms, max 50 ms (two frames over 16 ms) for the first strike in a session. The third strike in the same session: max 13.9 ms. The spikes are first-time compiles of code paths and object shapes (the shear's loose-part air above all).
- Browser, software GPU (about 10 frames a second, so 12 steps a frame): the script time per frame in the 10 s after the hit had p99 22.5 ms and max 40 ms. Before the hit: p99 20.6 ms, max 34 ms. Build 85 in the same test: p99 1,647 ms, max 3,843 ms, and the flight ended in a game over.

## Known

- The frame flies stiff from the swap until the modes job is done: about 3 s on a desktop at 2 ms a frame, more on a phone. A mend batch starts a new rebuild and drops the modes job in the works, so on a slow phone the frame may stay stiff while the spider mends (Tony's call below).
- The first big break and the first shear of a session pay for first-time compiles (Tony's call below).
- The mass of the pieces a staged break cuts loose stays in the plane until the swap (about 0.5 s).
- After the S3 strike, the damaged frame tears further 2 to 3 s later (176 sticks in node): its loads pass what its glue holds. Build 85 did the same.

## Next

- Tony's calls: the warm-up, and the spider's batches against the bending shapes.
- P4: chunks, with Tony's split calls (build 85's handoff).

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
