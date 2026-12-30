# The cards' test page

The whole game with the crew's cards and the places for the guns, for Tony to try before they go into the game (2026-12-26: "Start work on the cards and placement systems.").

- The page: `cardlab/index.html`. It keeps its own saved flights and cards, and starts with a hand of six: the glue board, two small slingshots, the mousetrap, the pin spikes and an elastic. The next two cards of the deck are small slingshots too, to merge four.
- The rules: `proc/cards.js`. A card's face: `proc/cardview.js`. The hand on the screen: `proc/cardhand.js` (Tony, 2026-12-30). The flight's side: `proc/cardgame.js`. The mounts and the two special spots: `pods` in `proc/grow.js`. The spider's work on a gun: `mount` in `proc/spider.js`.
- The guns' weight and the lift that they cover: `proc/weigh.js`, with each gun's `junk` in `PHYS.guns` (Tony, 2026-12-26: "Add the weight"). Its tests: `node test/unit_weigh.js`.
- The soap bubble maker: `proc/suds.js`, its water in `proc/weigh.js`, and the birds' slip in `proc/birds.js` (slide), and how it puts out a fire in `proc/fire.js` (tick). Its tests: `node test/unit_suds.js`.
- The glue board: `proc/glue.js`, with its two places on the wing's tips, and what the starlings do about it in `proc/birds.js` (sticks). Its tests: `node test/unit_glue.js`.
- A picture of all cards with no page: `node tools/cards_picture.js OUT.svg`.
- The tests: `node test/unit_cards.js`.
- Build: `python3 -I build.py ID`, then `python3 -I cardlab/build.py ID`.
