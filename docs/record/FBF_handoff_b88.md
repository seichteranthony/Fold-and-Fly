# FOLD → BUILD → FLY: handoff at build 88 — slow motion

`fold-build-fly_b88.html` is the game. `fbf_sources_b88.zip` holds the sources. Build 86's handoff covers the jobs and staged damage, and build 87's the camera and Tony's crash-simulator pivot. Bump `BUILD` in `engine.js`, then run `python3 build.py b89` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 39/39).

## What build 88 changed

- **Slow motion (flight.js `slowmo`, `PHYS.slowmo`; ui.html `FL.slow`):** Tony's call 1 at build 87, with his lower threshold.
  - The count: each stick lost in the last 10 s counts, less as it ages (its weight falls from 1 to 0 over the 10 s). Each stick of a part that hangs loose counts in full while it hangs, until the webs hold it still or the spider pulls it in. So a wing hanging by a thread keeps time slow for its rescue. A carried break (quiet) does not count twice.
  - The curve: up to `damage.micro` sticks (7), time runs at full speed. Past that, time runs at 1 / (1 + sticks past 7 / 30), and never slower than 0.15×. 8 sticks run at 0.97×, 37 at 0.5×, 64 at 0.34×, 120 at 0.21×.
  - Time slows at once, and speeds up again over `PHYS.slowmo.ease` (1 s of real time, a play-feel number).
  - What slows: the sim's clock, the props' spin, the wind and the debris. What stays in real time: the camera, the controls, and the hit-stop. So the player gets real time to act on a slow crash.
  - The jobs: a frame in slow motion needs fewer physics steps, so the job budget gains the time of the steps it skips (the smoothed ms a step costs times the steps skipped). No new knob.
  - The perf overlay shows the time scale when it is under 1. The bench CSV has a new last column, `slow`.
- **Bugs fixed on the way:**
  - A loose part that the webs hold still is built in where it hangs (`foldRebuild`). It used the full build, so dead sticks came back. It now uses the live build.
  - That build-in was dropped when a rebuild was already running. A repair batch now waits for the running rebuild.
- **Test 17:** a 4-stick nibble leaves time at 1×. A 64-stick strike gives 0.34× (the curve exactly), 0.55× 5 s later, and 1× after 10 s. A wing hanging on its hinge (107 sticks) gives 0.22×, and 1× once the webs hold it still.

## Measured at build 88

- S3 in node, with the game's frame loop at a steady 60 fps of real time:
  - The tree takes 120 sticks. The frame tears 175 more 2.7 s later and 20 more at 5.7 s (real time). No part hangs.
  - Time drops to 0.21× at once. It sits at the floor (0.15×) for 3.6 s. It is back to 0.5× at 12 s and 0.9× at 14 s, and back to full speed at 16.8 s.
  - 6 s of flight time pass in those 16.8 s of real time.
- S3 in the test browser (software drawing, about 6.6 frames a second):
  - The same shape. Each frame there counts at most 0.05 s, so 60 s on the wall clock was 19.7 s on the game's clock.
  - No page errors. The frame loop averaged 18.2 ms in slow motion, against 16.6 ms before the strike.

## Next

- Build 89: a finger on the rudder also takes the tail's elevators when it moves up or down far enough (Tony's request).
- Then, per Tony's call 2A at build 87: the additive structure, step by step (build 87's handoff).

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
