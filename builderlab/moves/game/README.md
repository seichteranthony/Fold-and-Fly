# The flying copy with both moves

Tony, 2026-12-26: "Build the flying copy". It is the whole game (build 282) with two more buttons above the throttle. The game's own files do not change.

Live: https://seichteranthony.github.io/Fold-and-Fly/builderlab/moves/game/. Its log id is `b282M`, and it keeps its saved flights apart from the game's.

![Folded on, the pull at half way, and two bodies](split.jpg)

- **Ends flat / Ends up:** both wing ends turn in one pull of 1 second.
- **Split body / Join bodies:** she lays the second body folded into the first. She takes off the parts that cross the gap. Then one pull of 1.5 seconds moves the bodies apart, and wing and tail open between them. The way back is the same in the opposite order.
- A press waits while she mends the plane, or until it is 4 m over the ground. One more press calls it off.

## How it works

| File | What it does |
| --- | --- |
| `moves.js` | The one new module: the folded and the open shape, the air of each, the pull, and her part of the work |
| `patch.py` | Each change to the game's files, as the old text and the new text |
| `build.py` | `python3 -I builderlab/moves/game/build.py` writes `index.html` from the game's files as they stand. With `--tree DIR` it writes the changed game into a new folder |

- The start plane and the plane with two engines are one frame. In the folded shape the second body lies inside the first, with its ribs 6 mm apart.
- In a pull the page works out the joints' rest places for each step, and the engine takes them just before that step. The step's first guess carries the pull along.
- The air has tables for both shapes and for ten places between them. It sees the folded bays as one sheet.
- The strips' trim goes from the one shape to the other with the pull.
- Engine 2 pulls once the bodies stand apart.

## What was checked

All of it ran the page's own loop on a slow software GPU, with the small planes.

- The ends go flat and up, with one body and with two: no crack and no change of height.
- Split and join, with the ends up and with the ends flat: no crack and no snapped stick. One to three paper squares lose an edge in the folded stack, and she mends them.
- At half throttle one engine is too weak for both bodies, and a split or a join costs about 2 m of height. At full throttle the plane keeps its height.
- Home after a split, a saved flight with two bodies, a start from the road, and a third engine after a split all work. A plane with a cut wing sinks and she mends it, with one body and with two.

Not checked: a phone's GPU, a gust or a hit in the middle of a pull, a landing with two bodies, and 4 or 5 engines.

## What this copy leaves out

- The longer wing with one engine.
- The accept test and the combat test, because they fly the game's own plane.
- A price: the second body's parts and its bands are free here.
- With 3 or more engines both buttons are off.
