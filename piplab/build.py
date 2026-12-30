# Pip's test page: the game as it is in this tree, with its own saved flights and cards. Pip starts with his small slingshot, and the other guns wait in the hand. Usage: python3 -I build.py ID, and then python3 -I piplab/build.py ID
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(root, 'build', 'fold-build-fly_' + sys.argv[1] + '.html'), encoding='utf-8', newline='').read()
BOOT = '<script>\nFBF.main.boot()'
TRY = """<script>
{ const start = FBF.cards.start, C = FBF.cards; C.start = function (who) { const D = start(who); C.gain(D, C.card(D, 'rocket', 1, null)); C.gain(D, C.card(D, 'gat', 1, null)); C.gain(D, C.card(D, 'trap', 2, null)); for (const r of [2, 1, 0]) C.gain(D, C.card(D, 'sling', r, null)); return D; }; } // this page alone: every gun waits in the hand, for the start plane can't take off with a gatling on it (19 g on 51 g)
</script>
"""
if page.count(BOOT) != 1 or page.count("'fbf2.") < 2:
    raise SystemExit('the page changed: look at BOOT and at the name of its saves')
page = page.replace("'fbf2.", "'fbf2.pip6.").replace(BOOT, TRY + BOOT)
with open(os.path.join(root, 'piplab', 'index.html'), 'w', encoding='utf-8', newline='') as f:
    f.write(page)
print('wrote piplab/index.html: ' + str(len(page.encode('utf-8'))) + ' bytes')
