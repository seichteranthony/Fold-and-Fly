# The story scenes and their test page

The scenes at the stops of the valley: the crew sees a place from afar and talks about it, its mark appears, he lands there, and then come the narrator, the crew's talk, a puzzle, and the talk in the air after it. The words are Tony's and Opus 4.6's (their scenes file of 2026-12-31). How a scene looks, what the crew does between the lines, the talk from afar and the numbers are Claude's. Spec 4.8 has the rules.

The post box is in the game from build 414 on (Tony, 2026-12-31, 17:55 UTC: "Unwind this tail and ship it."). The fruit stand (the file calls it the Coin Box) is on this page only (18:12 UTC: "Build it."). The live game needs his own yes for it: then its two modules go from `SCENES` in `story/build.py` into the list of `build.py`, and spec 4.8 gets them. This page is that same game with saves of its own, so a scene can be played again and nothing in the player's game changes.

- `python3 -I story/build.py` writes `story/index.html` from today's sources.
- The page goes on with its saved flight, as the game does. `?again` starts over: all of its saves go, a new plane stands at the farm, and the scene waits 300 m down the road. `?here` starts over too, with the plane beside the fruit stand and the talk from afar already said, so the scene begins at once. For both, the post box counts as seen. Both leave the address then, so a page that the phone opens again by itself goes on.
- `node test/unit_story.js` runs the tests of all of it.

## The parts

- `proc/story.js`: the engine. It finds the place, plays the talk from afar, sets the mark (`FBF.quests.add`), begins the scene at a landing within 30 m, and plays its beats. Its head comment says what a scene holds. The next scene is a module of its own that joins with `FBF.story.add`.
- `proc/slider.js`: the slider puzzle, three by three. Every mix takes ten slides. One who is stuck for 20 s sees the next right piece rock.
- `proc/prices.js`: the price lock. The sign has five fruits, each with its own price from 1 to 6. The lock asks for three of them, and a tap turns a dial to the next number. Both are new for each player. One who is stuck for 20 s sees a fruit rock whose dial is wrong, on the lock and on the sign.
- `proc/coinbox.js`: the second scene: the fruit stand, its sign, the money box and the coin.
- `proc/mailbox.js`: the first scene: its words, its views, what the crew does, and the drawing of the post box and the letters.
- `dartlab/play.js` and `dartlab/tale.js`: the narrator, as in the two openings.

## What holds

- The narrator's words stand low in the picture with no bubble. The crew talks in the small viewport's bubbles, as in the rest of the game. A tap goes on to the next words.
- The mark comes only after the talk from afar, and no landing starts the scene before it. A bird and a campfire hold that talk back.
- The throttle ends the scene. The next landing there goes on from its last mark: the open lock, the talk about the flag, or the coin in his pocket.
- The crew leaves the plane for the scene, so nobody is there twice. No new bird comes while it plays.
- The post box keeps its place in the save until it was reached. Only one who is 250 m past it finds it farther on [Claude's number; 75 m was too short on Tony's phone].
- The letters give 30 squares of paper [Claude's number]. The fruit stand gives nothing to the store, because its scene in the file names no gain.
- The coin has a circle with lines coming off it, and nobody says what that means. Chris puts it in his pocket. A later scene needs it.
- The talk after a scene comes 12 s after the start, with 25 s between its groups, and never beside a bird. Chris comes out onto the wing for a talk in the air, because nobody hears him in the cabin.
- The post box is a picture: the plane does not touch it.
- "Let go of my house." waits for a late scene, because "my house" moves from the dart to the plane only late in the story. Until then her older line stays (`proc/says.js`).
- The notes for the writer in the scenes file never show on the screen.
