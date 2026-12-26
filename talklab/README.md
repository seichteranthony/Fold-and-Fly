# The crew talks: the test page

The whole game of the newest build, with a button for each speaker. It starts in the air over the stream and saves no flight.

- The talk itself is the game's own: `proc/talk.js`, `proc/says.js` and `render/bubble.js` (docs/FBF_spec.md, 11.5).
- `lab.js` holds the buttons and nothing else. "Two talk" plays the acorn exchange of `docs/FBF_characters.md`, which the game does not play yet.
- `python3 -I talklab/build.py` writes `index.html` from the newest files of the game.
