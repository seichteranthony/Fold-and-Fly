# The cards' test page

The whole game with the crew's cards and the places for the guns, for Tony to try before they go into the game (2026-12-26: "Start work on the cards and placement systems."). They are in the game since build 365 (2026-12-30: "Played em. They all seem great. Good job ship it all.").

- The page: `cardlab/index.html`. It keeps its own saved flights and cards, and starts with a hand of six: a pen-spring mortar, a clothespin crossbow, a clicky pen, a medium slingshot, a gatling and the small slingshot that Pip brings. The next cards of the deck are three more small slingshots with a pen for each, to merge four.
- The rules: `proc/cards.js`. A card's face: `proc/cardview.js`. The hand on the screen: `proc/cardhand.js` (Tony, 2026-12-30). The flight's side: `proc/cardgame.js`. The mounts and the two special spots: `pods` in `proc/grow.js`. The spider's work on a gun: `mount` in `proc/spider.js`.
- The guns' weight and the lift that they cover: `proc/weigh.js`, with each gun's `junk` in `PHYS.guns` (Tony, 2026-12-26: "Add the weight"). Its tests: `node test/unit_weigh.js`.
- The soap bubble maker: `proc/suds.js`, its water in `proc/weigh.js`, and the birds' slip in `proc/birds.js` (slide), and how it puts out a fire in `proc/fire.js` (tick). Its tests: `node test/unit_suds.js`.
- The glue board: `proc/glue.js`, with its two places on the wing's tips, and what the starlings do about it in `proc/birds.js` (sticks). Its tests: `node test/unit_glue.js`.
- The hawk kite: `proc/kite.js`, what the starlings do about it in `proc/birds.js` (keeps) and `proc/swarm.js` (wary), and the wind's pull on it in `proc/weigh.js` (table) and `particle/frame.wgsl` (airJ). Its tests: `node test/unit_kite.js`.
- The party popper: `proc/popper.js`, its card's burn in `proc/cards.js` (trick, burn) and `proc/cardgame.js`, and the swarm's flight in `proc/birds.js` (startle). Its tests: `node test/unit_popper.js`.
- The sparkler: `proc/sparkler.js`, its card while it burns in `proc/cards.js` (lit) and `proc/cardgame.js`, and how small birds keep off in `proc/birds.js` (hot, singed). Its tests: `node test/unit_sparkler.js`.
- The bottle cap: `proc/bottlecap.js`, how its card comes back when he did not throw in `proc/cards.js` (out), and what a bird does at the knock in `proc/birds.js` (threat, knock). Its tests: `node test/unit_bottlecap.js`.
- The pen-spring mortar: its numbers in `shared/phys.js` (guns.mortar), how he loads it upright, hop by hop, and how long its thread is in `proc/gunner.js` (shellOf, hops, early), its capsule that comes open in `proc/shots.js` (pod, pop), its look in `proc/mortar.js`. Its tests: `node test/unit_mortar.js`.
- The clothespin crossbow: its numbers in `shared/phys.js` (guns.peg), how it waits loaded and aims at a wing in `proc/gunner.js` (hold, wing), its bolt that flies on through a wing in `proc/shots.js` (cut, past), the feathers that it cuts off in `proc/birds.js` (wingAt, slit), its look in `proc/crossbow.js`. Its tests: `node test/unit_crossbow.js`.
- The thimble catapult: its numbers in `shared/phys.js` (guns.thimble), its throw in `proc/gunner.js` (cup), its look in `proc/thimble.js`. Its tests: `node test/unit_thimble.js`.
- The soap dropper: `proc/soap.js`, its throw in `proc/bottlecap.js` (THROWS), and what the soap does in `proc/birds.js` (dry, lather, body, tires). Its tests: `node test/unit_soap.js`.
- The clicky pen: its card, where it goes and how often it pays for a gun in `proc/cards.js` (takes, tie, play, bonus), what its spring adds in `proc/gunner.js` (click, from `PHYS.pen`), and how a gun of pen parts looks in `proc/clickypen.js` and `proc/gunlook.js`. Its tests: `node test/unit_clickypen.js`.
- The grapples (`proc/tow.js`) are joined in: their own page is `grapplelab/`.
- How a card is placed: the small tilted square is `token` in `proc/cardview.js`, and the circles and their colors are `TOKEN`, `tint` and `marks` in `proc/cardhand.js` (blue: empty, orange: something is discarded, red: a card burns).
- How a card upgrades its match in play: `match` and `join` in `proc/cards.js`, and `join` and `count` in `proc/cardgame.js`.
- Which card a finger has: `onCard`, `along` and `choose` in `proc/cardhand.js`. The large discards: `TRAY` and `tray` there. The log of notices and of what the crew said: `proc/log.js`. Its tests: `node test/unit_log.js`.
- A picture of all cards with no page: `node tools/cards_picture.js OUT.svg`.
- The tests: `node test/unit_cards.js`.
- Build: `python3 -I build.py ID`, then `python3 -I cardlab/build.py ID`.
