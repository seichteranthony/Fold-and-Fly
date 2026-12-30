# The grapples' test page: the game as it is in this tree, with its own saves, a hand of grapples, and a plane that grows its second engine by itself. Usage: python3 -I build.py ID, and then python3 -I grapplelab/build.py ID
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(root, 'build', 'fold-build-fly_' + sys.argv[1] + '.html'), encoding='utf-8', newline='').read()
BOOT = '<script>\nFBF.main.boot()'
TRY = """<script>
{ const F = FBF, start = F.cards.start, C = F.cards; C.start = function (who) { const D = start(who); const NEW = ['gbadge', 'gyoyo', 'gzip', 'gcord', 'gsnake', 'glace', 'ggum', 'gbell'], OLD = ['gclip', 'ghand', 'gsix', 'gmitt', 'gcup', 'gclaw', 'gtape', 'gkite'], L = NEW.concat(OLD).map((k) => [k, 0]).concat([['gcord', 4], ['gsnake', 3], ['ggum', 4], ['glace', 2], ['gbell', 4], ['gzip', 3], ['gbadge', 4], ['gyoyo', 4], ['gkite', 4], ['gclaw', 4], ['gtape', 4], ['gsix', 2], ['gcup', 3], ['gmitt', 3], ['ghand', 2], ['gclip', 1]]); L.slice(0, 6).forEach(([k, r]) => C.gain(D, C.card(D, k, r, null))); for (const [k, r] of L.slice(6).reverse()) D.deck.push(C.card(D, k, r, null)); return D; };
  // this page alone: the first six of the second eight in the hand. Off the deck come first the bubble gum and the cat bell, then the first eight, and then all sixteen in higher grades
  F.birds.N.calm = 25; F.birds.SENT.splice(0, 0, ['merlin', 1], ['jay', 1], ['starlings', 3], ['raven', 1], ['falcon', 1], ['magpie', 1], ['starlings', 2], ['wave', 6], ['eagle', 10], ['magpie', 1], ['bald', 3], ['pelican', 1]); // the first birds come after 25 s, and the button sends these first
  let free = false, sent = -1e9; setInterval(function () { const G = F.main.G; if (!G || !G.run || G.testing || !G.Sp || !G.Crew || !G.I.live || !F.main.internals.flying()) return; if (!free) { free = true; F.opts.O.limits = false; } // parts are free here, until the player switches the part limits on again
    const B = G.Crew.board, M = B.list.find((q) => q.id === 'sister'); if (!M.on) F.board.put(B, F.board.mask(B) | 1 << B.list.indexOf(M), B.met, B.lost); // Sister is aboard from the start: she shoots the grapples
    if (F.spider.engines(G.Sp.form) < 2 && performance.now() > sent + 4000) { sent = performance.now(); if ((G.rankWant || G.Wn.pk.rank) < 2) { G.rankWant = 2; F.inputs.push(G.I, 18, 2, 0, 0, sent); } G.Sp.charge = 1; F.spider.superBuild(G.Sp, G.C.k); } }, 500); } // and the second engine comes at once, because a grapple stands between two bodies
</script>
"""
if page.count(BOOT) != 1 or page.count("'fbf2.") < 2:
    raise SystemExit('the page changed: look at BOOT and at the name of its saves')
page = page.replace("'fbf2.", "'fbf2.grapplelab2.").replace(BOOT, TRY + BOOT)
with open(os.path.join(root, 'grapplelab', 'index.html'), 'w', encoding='utf-8', newline='') as f:
    f.write(page)
print('wrote grapplelab/index.html: ' + str(len(page.encode('utf-8'))) + ' bytes')
