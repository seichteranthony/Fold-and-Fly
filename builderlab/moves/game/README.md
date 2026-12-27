# The flying copy with both moves

Tony, 2026-12-26: "Build the flying copy". Tony, 2026-12-27: "The spider should stick a crank in the wing and spin it to shift the wingtip. The spider has to build around the fuselage so that is all believable kinda. It should have like a roll out effect from one end and snap like it's spring loaded to the extents, and winch shut real slow."

It is the whole game (build 287) with two more buttons above the throttle. The game's own files do not change.

Live: https://seichteranthony.github.io/Fold-and-Fly/builderlab/moves/game/. Its log id is `b287M`, and it keeps its saved flights apart from the game's.

![Above: the split. Below: the winch, and the crank on the wing ends](split.jpg)

- **Ends flat / Ends up:** she sticks a crank in the wing and runs round with its arm. Its thread turns both wing ends in 1.5 seconds.
- **Split body:** the fuselage stays whole. She builds the second body around the outside of it, flat against its side like a second skin, with the new ribs in the same bay. Then she winds the crank and lets go. The pack springs out in half a second. Its bays roll out one after another from the fuselage, and the second body unfolds last.
- **Join bodies:** she winches the second body back against the fuselage in 8 seconds, and takes it apart there.
- A press waits while she mends the plane. A split or a join also waits until the plane is 4 m over the ground. One more press calls it off.

## How it works

| File | What it does |
| --- | --- |
| `moves.js` | The one new module: the folded and the open shape, the air of each, the pull, and her part of the work |
| `patch.py` | Each change to the game's files, as the old text and the new text |
| `build.py` | `python3 -I builderlab/moves/game/build.py` writes `index.html` from the game's files as they stand. With `--tree DIR` it writes the changed game into a new folder |

- The start plane and the plane with two engines are one frame. All that is right of the fuselage rides out by 288 mm. What stands between waits as a pack in the bay beside the fuselage, with its ribs 4 mm apart.
- A joint of the pack goes with the pack until the pack passes its place, and there it stays (`roll`). So the bays open one after another.
- The second body lies in the pack as a flat plate that leans on the fuselage's slanted side (`hug`).
- The spring pushes hardest at its start, and the stops take the speed at the end. The winch turns at one speed (`law`).
- In a pull the page works out the joints' rest places for each step, and the engine takes them just before that step. The step's first guess carries the pull along. When the game joins two steps into one (build 287), that step takes both ways. In the snap each step goes alone.
- The air has tables for both shapes and for ten places between them. It sees the folded bays as one sheet.
- The strips' trim goes from the one shape to the other with the pull. In the winch it goes over three places, since one engine flies the plane there.
- The second wheel and its prop open as soon as there is room for them.
- A part that is not built yet must hold nothing. The step keeps that in the same rows as the rest directions, so `wire` sets those rows. Before, three sticks of the next cabin counted as whole, and they pushed on the second nose with up to 3 N.

## What was checked

All of it ran the page's own loop on a slow software GPU, with the small planes.

- The ends go flat and up, with one body and with two: no crack.
- Split and join at half, 70% and full throttle: no crack and no snapped stick. At most one paper square loses an edge, and she mends it.
- In the snap the worst bend of a glued end is 53% of the bend that cracks it. A snap in 0.3 seconds came to 96%.
- At half throttle a split costs about 1.4 m of height, and at full throttle none. The winch costs under 1 m at each throttle.
- Home after a split, a saved flight with two bodies, a cut in the two-body plane and a start from the road all work. A third engine after a split worked on build 282, and was not flown again.
- 32 parts come off before a split, and 503 go on. In the first copy 110 came off.

Not checked: a phone's GPU, a gust or a bird's hit in a pull, a landing with two bodies, and 4 or 5 engines. A wing that is cut in the middle of the snap stays broken until a super build or the ground, and a cut in the middle of the winch brings the plane down.

## What this copy leaves out

- The longer wing with one engine.
- The accept test and the combat test, because they fly the game's own plane.
- A price: the second body's parts and its bands are free here.
- With 3 or more engines both buttons are off.
