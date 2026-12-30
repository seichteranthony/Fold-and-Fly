# The dart page

`dartlab/index.html` is a page of its own: build 94's paper dart in the new physics, in the game's painted valley. The game does not read this folder, and this folder changes nothing in the game.

Tony, 2026-12-30: "build the dart for the new physics, such that hits crumple it nice and realistic till it can't fly. The spider mends, but stopped is stopped, there is only one magic lifting wind that starts us off at 2/3rds treetop height."

- `sheet.js`: the folded sheet as a live mesh. An edge does not stretch, and it wrinkles past its limit. A bend past the paper's limit stays as a crease. No part is rigid, and no shape is stored for a crash. The step is implicit, so stiff paper stays stiff.
- `air.js`: build 94's vortex lattice, hung on the live points. It is solved again when the shape changes. A crumpled dart flies as its shape flies.
- `dart.js`: one flight: the wind, the finger's bends, the ground and the wood, the clock, and the stop.
- `crew.js`: Charlotte's mends.
- `draw.js`, `scene.js`, `page.js`, `shell.html`: the picture, the place and the page.
- `build.py`: builds the page (`python3 -I dartlab/build.py`). Two lines of `proc/valley.js` change on the way into this page, so its floor falls as steeply as the dart glides. The file itself stays as it is.
- `test.js`: the checks on the CPU (`node dartlab/test.js`, some 10 s).

Claude's readings, for Tony to confirm: the one wind replaces the dart's thermals, so there are none. The air is calm.

Not in it: the fold round, the plane in the tree, pickups, birds, sound. The two halves of a wing do not feel each other when they fold over, and leaves do not push the dart.
