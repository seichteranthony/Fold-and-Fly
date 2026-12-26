# The talk's test page: the whole game of the newest build with the talk in it. No file of the game changes.
# Usage, from the repository's folder: python3 -I talklab/build.py   (writes talklab/index.html, then runs the parse check)
import importlib.util, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
src = open(os.path.join(ROOT, 'build.py'), encoding='utf-8').read()
if src.count('\nmain()\n') != 1:
    raise SystemExit('build.py ends in another way now: look at how to take its ORDER and page')
game = {'__name__': 'game_build', '__file__': os.path.join(ROOT, 'build.py')}
exec(compile(src.replace('\nmain()\n', '\n'), 'build.py', 'exec'), game)
order = list(game['ORDER'])
at = [n for n, _ in order].index('render/quill.js') + 1
order[at:at] = [('talklab/letters.js', ''), ('talklab/bubble.js', ''), ('talklab/talk.js', '')]
order.insert([n for n, _ in order].index('proc/main.js'), ('talklab/lab.js', ''))
html = game['page'](ROOT, order)
bid = re.search(r"id: '(b\d+)'", html).group(1)
html = html.replace("id: '" + bid + "'", "id: '" + bid + "-talk'", 1).replace('<title>Fold → Build → Fly</title>', '<title>Fold &amp; Fly: the crew talks</title>', 1)
out = os.path.join(HERE, 'index.html')
with open(out, 'wb') as f:
    f.write(html.encode('utf-8'))
print('wrote talklab/index.html on ' + bid + ': ' + format(len(html), ',') + ' characters')
