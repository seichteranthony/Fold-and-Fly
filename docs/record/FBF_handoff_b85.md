# FOLD → BUILD → FLY: handoff at build 85 — perf step P2: small breaks go dead in place

`fold-build-fly_b85.html` is the game. `fbf_sources_b85.zip` holds the sources (earlier handoffs stay beside this one). Bump `BUILD` in `engine.js`, then run `python3 build.py b86` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 37/37). The perf spec is Tony's `Airship_Perf_Spec_v1_0`, followed step by step.

## What build 85 changed

- **Match heads (Tony):** standard match colors, green, red, white, yellow or blue, from the levers' palette (`MATCH`, with yellow added; `MATCH_HEADS`). The levers keep their own set.
- **Small breaks (perf spec P2, flight.js `damageInit`, `refill`, `stillJoined`, `microBreak`, `microMendOf`, `microMend`, `liveBuild`):**
  - A break of at most `PHYS.damage.micro` (7) sticks that cuts nothing loose marks its sticks dead (`P.dead`). The paper squares on them go dead too (`P.deadSkin`). The plane object stays the same: there is no rebuild.
  - "Cuts nothing loose": with the sticks dead, a short search (at most 300 joints) must find a live way between each dead stick's two ends. Around a paper square the way is 3 sticks. A band spar, a loose part's member, or a failed search takes the old full path.
  - `damageInit` runs in `planeFromBuild` (now a wrapper round `planeFromBuildBody`). It keeps the plane's cell tree (`P.cells`, also used by the GPU skin), each stick's paper, each joint's sticks, and a map of the paper square under each of the 16 points that `fillOf` samples on every lattice panel. The map matches the panels' fill on 99% of them.
  - **Readers of the flags:**
    - The aero: a dead stick has no drag, and lost covering paper has no friction.
    - Each lattice panel's fill drops to the share of its paper still there (`refill`), so the lift under a lost square goes with it.
    - The structure: the glue checks skip dead sticks, and a cut's strength (`cutHolds`) counts only live members. The knock finder skips dead sticks too.
    - The birds: the tip finder and the trader's perch skip dead sticks.
    - The spider: she plans from `liveBuild(P)`, so she sees dead parts as missing, and the HUD's "to go" count does the same. Her repair of a dead stick or square clears its flag (`microMend`), again with no rebuild.
  - The full rebuild path leaves dead sticks and paper out.
  - **Known drift:** the mass of dead parts stays in the plane's sums until the next rebuild (under 1% for a small break).
- **The GPU side (ui.html `skinPatch`):** a dead stick's or square's corners take the zero bone (an extra row of zeros), so they fold to a point. A repair gives them their own bones back. The skin build applies the flags the plane already has.
- **The crunch, per the spec:** a 40 ms hit-stop (the sim holds still while the picture goes on) and a small camera nudge. The pop sound waits for Tony's call: the game has no sound yet.
- **Test 15:** a 4-stick tip break goes dead in place, its panels lose their share of fill, and the spider brings it all back in the same plane.

## Measured at build 85

- The S2 tip break (the bench's 4 tip-rib sticks, with 4 paper squares), in node:
  - It costs 0.12 to 0.27 ms on four planes. The first break in a cold process took 0.6 ms (code warm-up), and the suite run 0.48 ms. The spec's target is 0.3 ms.
  - The worst step after it: 4 to 6 ms (was a 1.3 to 2.6 s rebuild).
  - The spider puts it all back in about 3 s, in the same plane, with the fill exactly as before.
- In the browser (software GPU), the break frame did no rebuild. The worst frame after it matched the software GPU's normal p99 (167 ms on the big daddy, where build 84 stalled 2,067 ms). A GPU read-back confirmed the 216 corners of the 4 dead sticks on the zero bone, and back on their own bones after the repair.

## Tony's calls at build 85

- Splits (P4): while the cut half is in view, its elevators stay touchable, and the auto trims trim each body by itself. The goal: a lucky flip sends it close enough for the grappling gun and the spider to winch it back.
- A half that is lost falls, stops simulating, and the spider takes it apart if you land by it.
- Match heads: standard colors, green, red, white, yellow and blue.

## Next

- P3: the job scheduler and staged damage for breaks that cut pieces loose: union-find on the cell bonds (in place of today's O(n²) piece search), mass by delta, the lattice and the trim warm-started over frames, the skin patched instead of rebuilt.
- P4: chunks with Tony's split calls.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
