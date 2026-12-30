# The grapples' test page

The whole game with the crew's cards and sixteen grapple guns, for Tony to try before they go into the game (2026-12-30: "Next is a bunch of different grapple guns.", and on their drawings "Build all eight". Then "start 8 more unique ones.", and on their drawings again "Build all eight").

- The page: `grapplelab/index.html`. It keeps its own saved flights and cards. The hand starts with six of the second eight. Off the deck come the bubble gum and the cat bell, then the first eight, and then all sixteen in higher grades. Parts are free, the second engine comes by itself, and Sister is aboard from the start.
- All sixteen grab a bird's tail feathers, and the bird pulls the plane along (Tony: "all are meant to grab tail feathers and pull us along some"). Their numbers: `PHYS.guns.gclip` to `PHYS.guns.gbell` in `shared/phys.js`.
- The place in the middle of the wing, the shot, the tow, the reel and how a bird on the line flies: `proc/tow.js`. The pull is the step's own string (input kind 17, the crane's), with a mark that it is a tow (`web` in `proc/keeper.js`). No shader changed.
- The second eight have no reel. What the player does with the badge reel's brake, the zip tie's clicks, the phone cord's beat and the shoelace reins: `proc/towplay.js`. The yo-yo's throws, the snake that scares the bird out of its chest, the gum that holds other birds and the bell that keeps them away: `proc/tow.js`.
- The figures and the bling of the grades: `proc/towlook.js`. The finger on the gun, the reel, and the controls in its place: `proc/towhand.js`.
- What the birds do about it: `tows` in `proc/birds.js`. The cards: `GRAPPLE` in `proc/cards.js`. A used one goes to the discard pile: `used` in `proc/cardgame.js`.
- They weigh nothing in the step yet: a step's places are joints that never change, and the middle of the wing moves as the plane grows (as with the glue board).
- The tests: `node test/unit_tow.js`.
- The code is in the game since build 365 (Tony, 2026-12-30: "Played em. They all seem great. Good job ship it all.").
- Build (on a tree with that code): `python3 -I build.py ID`, then `python3 -I grapplelab/build.py ID`.
