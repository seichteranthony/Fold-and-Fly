# FOLD → BUILD → FLY: handoff at build 81 — the grown planes

`fold-build-fly_b81.html` is the game. `fbf_sources_b81.zip` holds the sources. To build, bump `BUILD` at the top of `engine.js`, then run `python3 build.py b82` in `src/`. To test, run `node run_tests.js` (fold 17/17, flight 34/34 at build 81). `node tools/probe_grown.js [stage]` runs the full plane checks (about 3 minutes for all five).

## What build 81 changed

- **The grown planes** (`GROW`, `growBuild`, `growPlane` in flight.js). Rules build each plane, and the Sample list shows one stage for each prop count. `growPlane` balances a stage from its own lattice and weights in 0.3 to 0.7 s. Each stick takes its name from where it lies, so a stick keeps its name as the plane grows.
- **The rules** (one cell is one match, 48 mm):
  - The wing: four cells deep, 1.5° above a level tail (the stable V, built in, so the bare frame glides where the trim flies and each motor gets the right strands). Flat to a cell past the booms, then `dih[0]` (15 to 18°) to the struts and `dih[1]` (35 to 38°) at the tips.
  - The props: a nose prop on odd planes, pairs on the booms (5 cells out) and outboard every 5 cells, all on one line near the balance point's height, so power hardly pitches the plane. Outer pairs sit a cell further back, so their blades turn in other planes.
  - The tail: level, one cell below the props' line (clear of the wing's wake), on twin booms with a fin on each. The arm is 10 cells on the box planes and 5 on the one-prop plane. Five props add a pylon with a small fin.
  - The box: two cells wide, two rows tall up to four props and three from five on. Window sections are three bays long and one cell tall, with a platform at each sill for the seats. The one-prop plane has the seats only, on its keel.
  - The balance: the box slides under the wing (window sections ahead of or behind it, with gap, nose and tail bays), or the keel reaches forward, for the least frame margin at or above 12%.
- **The flight code:**
  - Trailing loops by shape (`trailingCells`): a trailing loop is one whose back stick no other loop shares. It serves the tabs, the elevator, the rudders and the spider's repair order. Binning by centers 2 mm apart had made every cell of a sloping fin a rudder.
  - The wake-leg core (matchstick planes only): a leg that passes another surface more than a chord down its length acts with a core half its strip wide. Legs that meet at a wing break run one way, and each surface treats the other's as its own. A fin at a wing break had felt a false forward push of 276 mN. The wing's lift and neutral point do not change. `DEBUG.noLegCore` turns the core off for comparison.

## Measured at build 81 (hands off, assists off, still air unless named)

| stage | sticks | mass | span | speed | glide | margin | worst cut | bank 20 s after 10°: glide / 50% / 80% / full | one outer prop idle, trim on | river, 60 s |
|---|---|---|---|---|---|---|---|---|---|---|
| one prop | 452 | 48 g | 1.00 m | 2.8 m/s | 7.3 | 22% | 4% | 0.0 / 0.0 / 0.0 / 0.0 | - | crashed (see below) |
| little box | 742 | 79 g | 1.15 m | 3.7 m/s | 4.9 | 18% | 11% | 0.0 / 0.0 / 0.2 / 3.7 | 48% of the rudder, 26° in 15 s | 17 m, no breaks |
| middle box | 929 | 102 g | 1.41 m | 3.9 m/s | 4.4 | 17% | 24% | 0.0 / 0.0 / 0.0 / 3.5 | 31%, 8° | 22 m, no breaks |
| four props | 1083 | 120 g | 1.70 m | 3.8 m/s | 4.6 | 11% | 12% | 0.0 / 0.0 / 0.0 / 2.0 | 45%, 11° | 11 m, no breaks |
| big daddy | 1379 | 150 g | 1.96 m | 3.9 m/s | 4.3 | 16% | 22% | 0.0 / 0.0 / 0.0 / 0.2 | 41%, 8° | 16 m, no breaks |

- The river runs fly with the spider, hamster, manager and trim, levers at 45%. The old twin swung ±75 m in the same kind of run.
- **The one-prop plane in the river:** it holds level flight at 2.8 m/s with about 1° of bank, but the wind (up to 2 m/s) carries it sideways into the valley wall. Its tips make it very roll-stable, so the spider's 3° of wing-edge pull cannot bank it into the wind. Asked Tony (below).
- **A test change:** a 0.5 rad/s roll kick dies in about 0.02 s on these light planes and cannot show a spiral. The checks use a 10° bank step instead.
- **The climb weakens the spiral:** in a climbing turn the outer wing flies a shallower path, meets the air at a higher angle and lifts more. A plain forward push at the balance point gives the same spiral. A long tail arm, tip dihedral and a margin near 15% keep it stable.

## Tony's calls at build 81

- Every prop count is a stage: 1, 2, 3, 4, 5 (6 to 9 maybe). The growth is smooth: the wing, booms and tail grow, and the box moves. The spider takes the box to make the new engine, and the crew move to the new box as it builds, exposed for a time.
- The trim setting is the one the player uses most. It keeps the strong props in check and allows emergency authority. The final limit will come from what the structure holds.
- The altitude hold is wrong (call 2A): the autopilot holds the angle of attack with the elevator and opens each prop's lever as its own band weakens. The trim keeps only its cap on the strong props. Full levers give a slight rise. Anywhere past the trim and short of full gives level flight. The player may switch it off.
- The box: two rows for smaller planes, three after four props, with room for turrets sticking out of the windows.
- The growth goes down to one prop, with seats only, where the windows will be.

## Next

1. The autopilot rework (call 2A), as its own build.
2. Growth in flight: a size between the stages (props at wing-area thresholds), the spider taking the box to make each engine, and the crew moving.
3. The one-prop plane in the river (the spider's steering).
4. Bring the parked tests back onto the grown planes.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics, not from lookup tables.
- Keep one path per behavior: remove duplicates rather than reconcile them.
- When a measurement conflicts with the plan, report it as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists for several items, American spelling.
- One change, one test, one report. Put comments at the ends of lines only, and parse-check every build.
