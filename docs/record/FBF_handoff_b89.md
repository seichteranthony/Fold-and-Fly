# FOLD → BUILD → FLY: handoff at build 89 — the rudder finger takes the elevators

`fold-build-fly_b89.html` is the game. `fbf_sources_b89.zip` holds the sources. Build 88's handoff covers slow motion. Bump `BUILD` in `engine.js`, then run `python3 build.py b90` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 39/39).

## What build 89 changed

- **The rudder finger takes the elevators too (Tony's request, ui.html `CTRL.elevPx`, the rudder branch of the pointer move):**
  - A finger holding the rudder (on a fin top, or a sideways stroke) still swipes it sideways.
  - When that finger moves up or down more than `CTRL.elevPx` (30 px, a play-feel number) from where it came down, it takes the tail's elevators too. They bend as a finger on their back edge would bend them: up lifts their back edge. Past the 30 px they follow the finger's further travel, with the same curve and the same airspeed gain as a finger on an edge, so they start from where they were and never jump.
  - The 30 px band around the height where the finger came down stays flat. So a small wobble while the finger swipes the rudder moves no elevator. Once the finger has taken them, the elevators hold still while it crosses the band, and back at that height they are about where they were when it took them.
  - Let go, and both go back as any released control does (`releaseTab` through the touch's `other`).
  - A second finger on the elevators takes them from the rudder finger. While it holds them, the rudder finger leaves them alone.
  - A held elevator no longer draws its resting gauge, whichever finger holds it.
- **The browser test (the little box in flight, `#test`):**
  - One finger (the mouse) on the fin top: 48 px right holds the rudder at 2.18°, and the elevators stay free. 20 px up leaves them free (inside the 30 px). 80 px more up takes them, and they bend from their rest (−0.99°) to +0.92°. 160 px down brings them to −2.11°. Let go, and both are free.
  - Two fingers (touch): the rudder finger takes the elevators. A second finger on their back edge takes them over and moves them, and the rudder finger then leaves them alone. The second finger lets go, and the rudder finger takes them back where they stand, with no jump. Both fingers let go, and all is free.
  - No page errors.

## Next

- Tony's calls in the build 89 report.
- Per Tony's call 2A at build 87: the additive structure, step by step (build 87's handoff).

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
