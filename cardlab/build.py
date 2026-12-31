# The cards' test page: the game as it is in this tree, with its own saved flights and some cards to start with. Usage: python3 -I build.py ID, and then python3 -I cardlab/build.py ID
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(root, 'build', 'fold-build-fly_' + sys.argv[1] + '.html'), encoding='utf-8', newline='').read()
BOOT = '<script>\nFBF.main.boot()'
TRY = """<script>
{ const start = FBF.cards.start, C = FBF.cards; C.start = function (who) { const D = start(who); for (const [k, r] of [['peg', 1], ['thimble', 0], ['pen', 0], ['sling', 1], ['gat', 1], ['pen', 0], ['pen', 0], ['elastic', 0], ['cap', 0], ['popper', 0], ['trap', 2], ['sparkler', 0], ['glue', 1], ['kite', 1], ['popper', 0], ['ghand', 0], ['gclip', 0], ['pins', 1], ['owl', 1], ['gat', 1], ['gat', 1], ['gat', 1], ['gat', 1], ['sling', 1], ['sling', 1], ['sling', 1], ['suds', 1], ['stirling', 1], ['hook', 1], ['tape', 1], ['lamp', 1], ['rocket', 1], ['sling', 2], ['pen', 0], ['sling', 0], ['pen', 0], ['sling', 0], ['pen', 0], ['sling', 0]]) C.gain(D, C.card(D, k, r, null)); return D; }; }
// this page alone: a clothespin crossbow, a thimble catapult, a clicky pen, a medium slingshot, a gatling and the small slingshot that Pip brings in the hand; three more small ones, each with a pen, come first off the deck, to merge, and then two more pens, an elastic, a bottle cap, the party popper, the mousetrap, the sparkler, the glue board, the hawk kite, a second party popper, two grapples and the other guns, with eight Fine ones for a mix
</script>
"""
if page.count(BOOT) != 1 or page.count("'fbf2.") < 2:
    raise SystemExit('the page changed: look at BOOT and at the name of its saves')
page = page.replace("'fbf2.", "'fbf2.cardlab23.").replace(BOOT, TRY + BOOT)
with open(os.path.join(root, 'cardlab', 'index.html'), 'w', encoding='utf-8', newline='') as f:
    f.write(page)
print('wrote cardlab/index.html: ' + str(len(page.encode('utf-8'))) + ' bytes')
