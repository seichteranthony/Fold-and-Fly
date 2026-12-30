"""The valley's test page: the game's page with the warps (valleylab/warps.js). Usage: python3 -I valleylab/build.py N   writes valleylab/index.html as test N"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STYLE = '''#tbs #warp { font-weight: 400; }
#warps { position: absolute; right: calc(6px + env(safe-area-inset-right, 0px)); top: calc(172px + env(safe-area-inset-top, 0px)); width: min(330px, calc(100vw - 12px)); box-sizing: border-box; padding: 8px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; pointer-events: auto; background: rgb(var(--sheet)); border: 2px solid rgb(var(--ink)); border-radius: 8px; z-index: 5; } /* the test page's warps */
#warps[hidden] { display: none; }
#warps button { min-height: 46px; padding: 4px 5px; background: rgb(var(--paper)); border: 1.5px solid rgb(var(--ink)); border-radius: 7px; }
#warps button:active { transform: translateY(1px); }
@media (max-height: 600px) { #warps { top: 6px; right: 230px; } }
</style>'''


def main():
    n = sys.argv[1]
    with open(os.path.join(ROOT, 'build.py'), encoding='utf-8') as f:
        source = f.read()
    game = {'__name__': 'gamebuild', '__file__': os.path.join(ROOT, 'build.py')}
    exec(compile(source[:source.rindex('\nmain()')] + '\n', 'build.py', 'exec'), game)  # the game's own list of modules and its page, without the build of the game
    order = list(game['ORDER'])
    at = [f for f, _ in order].index('proc/main.js')
    order.insert(at + 1, ('valleylab/warps.js', ''))
    html = game['page'](ROOT, order)
    was = re.search(r"FBF\.BUILD = \{ id: '(b\d+)'", html)
    html = html.replace(was.group(0), "FBF.BUILD = { id: 'valley test " + n + " on " + was.group(1) + "'", 1)
    for a, b in (('<title>Acorn Airway</title>', '<title>Acorn Airway: valley test ' + n + '</title>'), ('</style>', STYLE)):
        if html.count(a) < 1:
            raise SystemExit('shell.html has no ' + a)
        html = html.replace(a, b, 1)
    with open(os.path.join(HERE, 'index.html'), 'wb') as f:
        f.write(html.encode('utf-8'))
    print('wrote valleylab/index.html: ' + format(len(html), ',') + ' characters')


main()
