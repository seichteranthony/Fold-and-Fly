# FOLD → BUILD → FLY: handoff at build 83 — match heads, the spare-prop reserve, perf step P0

`fold-build-fly_b83.html` is the game. `fbf_sources_b83.zip` holds the sources (earlier handoffs stay beside this one). Bump `BUILD` in `engine.js`, then run `python3 build.py b84` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 35/35). The perf spec is `Airship_Perf_Spec_v1_0` (Tony's upload at build 83), followed step by step.

## What build 83 changed

- **Match heads (visual only):** every stick is drawn with a red head at one end. From stick to stick, its length varies by up to 3% and its head by up to 30%. The look comes from a hash of the stick's name, so it holds through frames and rebuilds. One function (`stickPrisms`) now draws sticks for the still frame and the flexing frame, where there were two near-copies.
- **The hamster's reserve (Tony):** when no running prop needs him, he winds an off prop past full to 200%, at 75% of his pace (`PHYS.hamster.over` 2, `overRate` 0.75). A running prop that needs him comes first. Test 13 covers it.
- **Perf step P0 (the spec's instrumentation):**
  - Phase timers in the flight loop: frame, physics (with the plane rebuilds inside it, timed in `flight.js`), geometry rebuilds, render, the whole loop.
  - A draw-call and vertex counter on every WebGL context, with each call's vertices.
  - An overlay: `?perf=1` or the P key. It shows the last 240 frames, phase times, draws, vertices and sticks, with its text built four times a second.
  - A bench harness: `?bench=S1` to `S5`, with `&plane=` (default the big daddy), `&secs=` and `&at=` (the damage time, default 20 s). A seeded random gives the same course each run. It writes the CSV to the console, offers a download link, and sets `window.__bench`. S1 is steady flight, S2 an edge break (4 sticks), S3 a strike on the left engine (120 sticks), S4 a split along the middle, and S5 sustained flight (600 s).
  - `FLY.breakSticks(sim, ids, why)` breaks sticks through the game's own path.

## Baselines (P0)

CPU, in node on the dev machine, frame flexing, birds, hamster, manager and trim on:

| | Little box (1042 sticks) | Big daddy (1815 sticks) | Spec |
|---|---|---|---|
| S1 physics per 60 Hz frame | 3.7 ms | 3.9 ms | 3.0 ms |
| S2 edge break, worst step after | 1,285 ms | 2,577 ms | under 17 ms |
| S3 engine strike, worst step after | 1,355 ms | 2,490 ms | 20 ms |
| S4 split, worst step after | 838 ms | 950 ms | 25 ms |

- The break call costs under 1 ms. The stall comes from the rebuild after it: a full plane build (180 to 340 ms) and a trim solved to convergence (about 700 ms), the spec's suspects.
- In the browser (headless, with WebGL drawn on the CPU, so the render times run high), every frame builds and uploads about 492,000 vertices of 19 numbers each, about 37 MB a frame. The JS render phase alone takes about 85 ms there.
- The scene draws twice each frame: the side-view inset redraws everything, terrain included. One call carries 171,000 vertices.
- The frame loop reads pixels back from the GPU (Chrome logs "GPU stall due to ReadPixels"). The spec forbids that.

## The spec's open questions, answered from the code

- **The renderer:** WebGL1. Path B as written needs WebGL2 (instancing, float textures).
- **The structural sim:** sticks are objects, the frame bends in 8 modes, and the aero lattice keeps at most 320 panels. There are no cells or chunks yet, so P1 must add them.
- **The one-second stall:** the rebuild after any break (above).
- **Which half survives a split:** today, the biggest piece with a hull. Asked Tony.

## Next

P1 per the spec, starting from the measured hot spots: stop rebuilding vertex arrays every frame (static buffers, sticks carried by cells), draw only the plane in the side inset, and take readPixels out of the frame loop. Then P2 and P3 for the break stall (incremental mass, a warm-started trim, time-sliced jobs).

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build (the check caught an apostrophe in a string this build). Fly the checks with the frame flexing, as the game does.
