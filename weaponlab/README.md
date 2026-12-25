# The weapons lab

A test page of its own for the crew's guns, on the game's own plane. Tony, 2026-12-25: "Two distinct gun prototypes, small and medium. One visual situation. The characters is missing, so initially it's just a 2 axis joint like a man ready to fire holding it", "But before we draw em they gotta be 3d on the plane", and "No its the same crossbow for this one [weapon] for prototyping the system".

- The page: `weaponlab/index.html`, one file, so it works from a download.
- The plane: the game's matchstick plane in its last form (five engines and the whole cabin), from `proc/grow.js` and `proc/frame.js` as they are, at rest (`harvest.js` writes `data/plane.json`).
- The picture: the sound lab's own view (`soundlab/view.js`, WebGL2), read as it is.

## What it shows

- **One gun, two places**: the clothespin crossbow (spec 13.6) at the cabin's left crew pod, where it fires to that side alone, and at a wing slot on the right wing, where its field of fire is wider (Tony, 2026-12-25: "The crew pod only shoots to one side so the wing slots usually have better field of fire.").
- **The stand-in**: one joint with two axes, turn and tilt, at a crouched mouse's shoulder (34 mm over its floor, Claude's draft), on a post. Its rings show the two axes. The gun's stock sits at the joint.
- **The field of fire**: thin blue lines at its edges.
- **Fire**: a bolt leaves the muzzle at 14 m/s and flies with gravity and drag (spec 13.2: only shots join the physics), from the plane at rest, with no wind.

## Controls

Drag to turn the camera, pinch or the wheel to zoom. Crew pod and Wing slot pick a gun and look at it. Aim by hand: a drag turns and tilts the picked gun inside its field of fire. Sweep: both guns sweep their fields by themselves.

## Files

`guns.js` (the crossbow and the stand-in, in metres), `page.js` (the scene, the shots, the camera and the buttons), `shell.html`, `build.py` (`python3 -I weaponlab/build.py` writes `index.html`), `harvest.js` (`node weaponlab/harvest.js`, after the plane changes).

Every size, arc and speed here is Claude's draft, for Tony to change.
