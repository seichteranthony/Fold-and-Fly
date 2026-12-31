# The story scenes and their test page

The scenes at the stops of the valley: a place beside the road, the narrator, what the crew says there, a puzzle, and the talk in the air after it. The words are Tony's and Opus 4.6's (their scenes file of 2026-12-31), word for word. How the scene looks, what the crew does between the lines and the numbers are Claude's.

This page is the whole game with the first scene, the Mailbox, and the new flight lines. Its saves are its own, so a try here changes nothing in the player's game. **The live game has none of it** until Tony says so: `build.py` at the root does not list these modules.

- `python3 -I story/build.py` writes `story/index.html` from today's sources.
- The page goes on with its saved flight, as the game does. `?again` starts over: all of its saves go, a new plane stands at the farm, and the scene waits 200 m down the road. `?here` starts over too, with the plane beside the post box, so the scene begins at once. Both leave the address then, so a page that the phone opens again by itself goes on.
- `node test/unit_story.js` runs the tests of all of it.

## The parts

- `proc/story.js`: the engine. It finds the place (a straight and level stretch, clear of tunnels, bridges, gas stations and the farm), sets the pip (`FBF.quests.add`), begins the scene at a landing within 30 m, and plays its beats. Its head comment says what a scene holds. The next scene joins with `FBF.story.add`.
- `proc/slider.js`: the slider puzzle, three by three. Every mix takes ten slides. One who is stuck for 20 s sees the next right piece rock.
- `proc/mailbox.js`: the first scene: its words, its views, what the crew does, and the drawing of the post box and the letters.
- `story/words.js`: the new flight lines, 54 of the crew and 33 of the birds. They replace the game's lines on this page alone.
- `dartlab/play.js` and `dartlab/tale.js`: the narrator, as in the two openings.

## What holds

- The narrator's words stand low in the picture with no bubble. The crew talks in the small viewport's bubbles, as in the rest of the game. A tap goes on to the next words.
- The throttle ends the scene. The next landing there goes on from its last mark: the open lock, or the talk about the flag.
- The crew leaves the plane for the scene, so nobody is there twice. No new bird comes while it plays.
- The post box keeps its place in the save until it was reached. Only one who is 250 m past it finds it farther on [Claude's number; 75 m was too short on Tony's phone].
- The letters give 30 squares of paper [Claude's number].
- The talk in the air comes 12 s after the start, with 25 s between its groups, and never beside a bird. Chris comes out onto the wing for it, because nobody hears him in the cabin.
- The post box is a picture: the plane does not touch it.
- "Let go of my house." waits for a late scene, because "my house" moves from the dart to the plane only late in the story. Until then her line of today stays.
- The consultant's notes in the scenes file never show on the screen.

## To put it in the game (after Tony's yes)

1. Add `dartlab/play.js`, `dartlab/tale.js`, `proc/slider.js`, `proc/story.js` and `proc/mailbox.js` to `ORDER` in `build.py`, before `proc/main.js`.
2. Move the lines of `story/words.js` into `proc/says.js` and `proc/birds.js`, and into the character file and the cards (`test/unit_talk.js` checks them there).
3. Write the section on the story scenes in `docs/FBF_spec.md`, then build the next number.
