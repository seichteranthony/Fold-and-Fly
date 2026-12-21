# FOLD → BUILD → FLY: handoff at build 90 — tapered wings and a stronger tail

`fold-build-fly_b90.html` is the game. `fbf_sources_b90.zip` holds the sources. Build 88's handoff covers slow motion, and build 89's the rudder finger. Bump `BUILD` in `engine.js`, then run `python3 build.py b91` in `src/`. Tests: `node run_tests.js` (fold 17/17, flight 40/40). `node tools/probe_grown.js [stage]` runs the plane checks.

## What build 90 changed (Tony's call A at build 89: the shape and the tail now, on the five stages)

- **The wing tapers (flight.js `growBuild`: `chAt`, `chRib`, `chIn`):**
  - Each column of cells is one row deeper (front to back, not taller) for each pair of engines outside it. The leading edge stays straight. The back edge steps back at each engine. This is my reading of Tony's note at build 89, and he did not correct it.
  - The little box and the middle box: 5 rows between the booms, 4 outside them. The four-prop plane and the big daddy: 6 rows between the booms, 5 from a boom to the outer engine, 4 outside. The one-prop plane has no engines on its wing, so its wing stays 4 rows deep.
  - A deeper column gets a third Warren spar, a row in from its back edge. The posts that hang a boom or a nacelle reach the back edge of the deeper side. The crew box's roof follows the middle's depth.
  - The tail keeps its arm behind the deepest back edge, so it moves back 1 cell (the little and middle box) or 2 cells (the four-prop plane and the big daddy). A trial with the tail left in place rolled out of a bank more slowly at 80% and full levers on every box plane.
- **The tail (`growBuild`, the tailplane's spars):** a Warren spar, 24 mm deep, under each edge of the tailplane, from each tip in to one cell inside each boom.
  - Build 89's tailplane broke just past a boom, where it hangs out as one thin row of cells. The spar code was already there, but no stage turned it on.
  - Spars across the whole span were too heavy at the back. The little box could not balance (margin −2%).
- **Two fixes that the new shape needed:**
  - The middle box: dihedral 21° and 41° (was 18° and 38°). The deeper middle carries more of the lift on the flat part. The nose prop's twist then held the plane in a 1.8° bank at 80% levers, and test 12 asks for less than 1°. Now the bank is 0.2°.
  - The tail pin (`planeFromBuild`, the gear): of the rear points that touch the ground at once, the pin now goes under the outermost one, with a second pin under its mirror. The big daddy's box moved forward to balance the heavier tail. Its one pin, under the middle of the box's floor, then carried 69% of the plane's weight (1.5 N). No upright stick meets that joint, so the floor sticks bent until they broke, and the whole back came off 1.5 s into the take-off run. Now two pins sit under the box's back corners, where the side posts carry the load. On the twin-boom tails, each pin moves from the boom's inner lower chord to its outer one.
- **Test 18 (new):** each wing is one row deeper inside each pair of engines. With the frame flexing at 80% levers, each stage holds a full stroke for 3 s: the rudder at 30° with the elevator 20° up, then the elevator 20° down alone.

## Measured at build 90 (build 89 → build 90; hands off, spider and assists off, still air, unless named)

| stage | sticks | mass | wing | trim | glide | margin | worst cut at 1 g | bank 20 s after a 10° bank, 80% / full levers | one outer prop idle: rudder used, turn in 15 s | full stroke at 80% levers: sticks lost |
|---|---|---|---|---|---|---|---|---|---|---|
| one prop | 676 → 720 | 75 → 79 g | 2028 cm² (same) | 3.47 → 3.57 m/s | 4.55 → 4.32 | 21 → 24% | 1 → 2% | 0.0 / 0.0 → 0.0 / 0.0 | - | 0 → 0 |
| little box | 1042 → 1162 | 113 → 124 g | 2397 → 2627 cm² | 4.37 → 4.30 | 3.18 → 3.22 | 17 → 14% | 6 → 10% | 0.3 / 6.3° → 0.0 / 0.3° | 94%, 175° → 90%, 122° | 0 → 0 |
| middle box | 1217 → 1301 | 134 → 141 g | 2950 → 3180 cm² | 4.36 → 4.32 | 3.15 → 3.17 | 16 → 16% | 13 → 14% | 0.7 / 7.3° → 0.2 / 6.7° | 48%, 17° → 51%, 16° | 1 → 0 |
| four props | 1433 → 1641 | 159 → 178 g | 3503 → 4195 cm² | 4.37 → 4.25 | 3.21 → 3.32 | 11 → 14% | 9 → 10% | 0.0 / 4.6° → 0.0 / 7.6° | 59%, 18° → 67%, 27° | 15 → 0 |
| big daddy | 1815 → 2047 | 198 → 219 g | 4056 → 4748 cm² | 4.43 → 4.39 | 3.11 → 3.11 | 16 → 16% | 18 → 19% | 0.0 / 4.2° → 0.0 / 1.5° | 62%, 19° → 60%, 16° | 63 and 63 → 0 |

- **Strong control** (node, the frame flexing, a fresh plane for each case, a full stroke held 3 s, then 3 s free; at 80% levers four cases: elevator up, elevator down, rudder, rudder with elevator up; at full levers also rudder with elevator down):
  - At 80% levers, build 89 lost tailplane sticks past a boom on three stages (table). Build 90 lost none in any case.
  - At full levers, build 89 lost sticks on four stages (the big daddy lost 63 tailplane sticks in three cases). Build 90: the little box cracks 2 fin sticks with the rudder and the elevator down (build 89 cracked 1 fin and 1 tail stick there). The big daddy cracks 11 single sticks at the boom posts and the tail end in a full-power whip stall with the elevator held up. Each of those joints was 0 to 4% past its limit. The tail stays on, and the spider puts the sticks back.
- **In the browser game** (the big daddy 30 m up at 60% levers, spider and assists on, one finger on the fin top: rudder full right, then 230 px up for the elevator, held 3 s): build 89 lost 21 tailplane sticks. Build 90 lost none.
- **Take-off** (the game's start on the strip, full levers): all five lift off with no breaks, above 0.5 m at 2.5 to 3.4 s, the same as build 89 within 0.2 s. In the browser, the big daddy flies the S1 bench with no breaks.
- **The river check at 45% levers:** the box planes fly 60 s with no breaks, as at build 89. The one-prop plane still sinks to the floor, as at build 89. Its bounces broke it apart at build 89 (35 breaks). Now they break nothing.
- **Seen, not changed:**
  - At full levers, the four-prop plane rolls out of a bank more slowly than at build 89 (7.6° left 20 s after a 10° bank, against 4.6°). Two more degrees of dihedral gave 6.2°, and four more gave 7.7°, so I left it.
  - The planes are 4 to 21 g heavier.

## Next

- Per Tony's call 2A at build 87: the additive structure, step by step (build 87's handoff). Step 4, the square-by-square growth, takes Tony's growth rule from build 89: cells fill to a threshold, then new cells join the parent structures. The taper rule then says how deep each new column is.

## Working agreements (Tony's rules)

- Tony makes every design call: ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build. Fly the checks with the frame flexing, as the game does.
