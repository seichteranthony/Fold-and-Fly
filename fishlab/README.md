# The test page of the campfire's cards

`fishlab/index.html` is the whole game of today with go fish at the campfire (spec 13.12). It has saves of its own, so a try here changes nothing in the player's game.

- It starts at night beside the road, with the crew aboard and the largest plane that the device carries. Both wings are gone, so the crew sits down at the fire after some seconds and "Play Cards" shows.
- On this page alone the spider works so slowly that the repair takes 5 minutes (`SECS` in `build.py`). In the live game even the worst wreck takes about 100 s, and "Play Cards" needs 2 minutes.
- The live game has the cards since build 411. This page stays for a try with the long repair. To build it again: `python3 -I build.py ID` and then `python3 -I fishlab/build.py ID`.
