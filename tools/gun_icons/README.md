# The guns' icons

The nine guns of spec 13.6 as icons, in the brush look of the clothespin crossbow that Tony kept on 2026-12-25: tan dry-brush wood, black calligraphy, a little steel or color, on clear ground. They sit in `assets/icons/guns/`, each at 256 and 96 px, beside the game's band, paper and stick icons.

- `crossbow.py`: the crossbow, from Tony's own sketch (`python3 crossbow.py 1 -1`).
- `brushlib.py`: the brush kit the others share.
- `icons.py`: the slingshot, blowgun, mortar, glue gun and magnifying glass. `redo.py`: the thimble catapult, the gatling and the rocket launcher, painted again after Tony's "The middle row fails."

Each script writes NAME.png (1024 px on paper) and NAME_256.png (clear ground) in the folder it runs in. It needs Python 3 with numpy and Pillow.
