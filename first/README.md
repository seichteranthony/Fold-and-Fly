# The first flight's test page

The whole game as a player has it who never played, with the first flight's guidance on (spec 4.7). Its saves are its own, so a try here changes nothing in the player's game.

- `python3 -I first/build.py` writes `index.html` (the game) and `dart.html` (the dart's page) from today's sources.
- `?again` starts from the very beginning. `?plane` starts with the plane on the road, with no dart.
- The sources are `proc/first.js`, `proc/dumpster.js`, `proc/stops.js`, `render/stops.js` and `dartlab/lesson.js`. They are in the game too, and off there until Tony says yes: `FIRSTFLIGHT` in `proc/first.js`'s `on`.
