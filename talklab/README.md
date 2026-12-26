# The crew talks: a test page

Tony, 2026-12-26: "The second viewport looks at the speaking character and we speech bubble off them over the main window." To three drawings of the bubble he said: "A: one brush line".

This folder is a test page of its own. No file of the game changes. It runs the newest build with the talk added, starts in the air over the stream, and saves no flight.

## What is in it

- `letters.js` (`FBF.letters`): the page's brush for whole sentences, on `render/quill.js`.
- `bubble.js` (`FBF.bubble`): the bubble, one closed line from the mouth round the words and back. HTML and SVG alone, made once as it opens.
- `talk.js` (`FBF.talk`): who talks, for how long, and the small viewport's eye on the one who speaks.
- `lab.js`: the glue and every stand-in. It does not go into the game.
- `build.py`: `python3 -I talklab/build.py` writes `index.html` from the newest files of the game.
- `test.js`: `node talklab/test.js` checks the lines, the bubble's place and the rules of the talk without a GPU.

## How a new body talks

Its own file calls `cast` once. After that any code may let it say a line.

```js
FBF.talk.cast('chris', { name: 'Chris', tall: 0.07, see: (o) => { /* the mouth's place into o.mouth, the way of the face into o.way (world) */ return true; } });
FBF.talk.say('chris', 'One line.');                    // dropped while someone talks or a bird warns
FBF.talk.scene([['pip', 'One.'], ['chris', 'Two.']]);  // waits for a bird that warns, and goes on after it
FBF.talk.open();                                       // how far the speaker's mouth is open now, 0 to 1
```

`tall` is how much of the character the viewport shows (m). `see` gives false while the character is not there.

## The rules it keeps

- A bird that warns closes the bubble at once, and the viewport goes back to its own view. A joke never hides a warning.
- No viewport, no talk: in the options, in a trade with the crow and in the accept test nobody speaks.
- Under a bird's chest the bubble stands lower. A phone that turns gets the bubble at its new place.

## Stand-ins, until Tony says otherwise

- Charlotte is a dot until her body comes.
- What brings a line by itself: birds that fly in, a break of 8 or more parts, a flap held at its full pull. So is the quiet between two lines (25 s) and before the same line again (180 s).
- "Flies on" or "Stops for a talk": both are here by a button. The call is Tony's.
- The numbers of the bubble, the lens and the times are Claude's.
- The lines are all from `docs/FBF_characters.md` and `docs/crew_cards/`. None is new.

## Into the game, on Tony's yes

`proc/pip.js` asks `FBF.talk.eye` for its eye, `proc/main.js` calls `FBF.talk.tick` in each drawn frame, and each body calls `FBF.talk.cast`. `letters.js` and `bubble.js` move to `render/`, `talk.js` to `proc/`, and all three into `build.py`'s ORDER.
