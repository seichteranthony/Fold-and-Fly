# One move for the wing ends and the body

Tony, 2026-12-26: "The spider needs an elegant way to set and unset the diahedral ends of tfe wings in one go. The same shorten/extend would let her split the fuselage in half and extend it out working with the wing and tail centers. Idk though make a subfolder and try it first though."

Live: https://seichteranthony.github.io/Fold-and-Fly/builderlab/moves/. What the move is and what it needs stands in `../PLAN.md`, "One move for the wing ends and the body".

The game with both moves, live physics and all, is in `game/`.

Study code. No game file loads it, and it changes none. It reads the game's own step (`test/cpu_step.js`), air (`test/cpu_air.js`), holds and trim.

| File | What it does |
| --- | --- |
| `plane.js` | A small plane maker with names: a joint's place comes from the layout. Each bay has a width and each wing end a lean |
| `steps.js` | The moves as layouts: the split, the spread, a longer wing, and the way back |
| `sim.js` | The flight. The rest shape moves while the plane flies, and new parts join in flight. It changes two things in memory: the step's first guess, and the air's paper |
| `fly.js` | `node builderlab/moves/fly.js CLIP OUT.json` flies one clip and prints its worst loads. Clips: `flat`, `up`, `split`, `join`, `flat2`, `up2`, `splitF`, `joinF`, `longer` |
| `pack.js` | `node builderlab/moves/pack.js FOLDER` packs the clips into `moves.bin` |
| `page.js`, `run.js`, `shell.html`, `build.py` | The page. `python3 -I builderlab/moves/build.py` writes `index.html` |

## What was checked

- With one body the plane has the 457 sticks and 150 squares of the game's own plane with one engine. With two bodies it has 806 sticks and the game's has 808. The differences are the wing ends, whose sticks here keep a matchstick's length, and the wheels: each body keeps one wheel, out to its side.
- All nine clips end with no cracked glue. The worst bend is 63% of the glue's break, right after new flaps go on. During a pull the worst is 44%.
- Pulls of 0.3 seconds (the bodies) and a turn in 0.25 seconds (the wing ends) hold too. `T='{"split":0.3,"spread":0.3,"turn":0.25}'` sets the times.
- `HOLD=0.02` lets the moving sticks go nearly free at their ends. The split holds, and the wing ends crack when they rise.

## What is simple here

- The new parts are stiff from the moment they go on, and their weight comes on over 6 and 3.5 seconds. At her pace today they take about 56 and 26 seconds, without her walks.
- A stick that slides is one straight member whose length changes. Two real sticks beside each other would rub, and they would be stiffer.
- There is no cabin, no wind and no ground.
