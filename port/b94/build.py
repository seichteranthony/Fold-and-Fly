# Assemble the single-file game from the three sources.
#   python3 build.py b27   ->   build/fold-build-fly_b27.html
# Bump BUILD { id, title } at the top of engine.js by hand for each build.
import sys, os
bid = sys.argv[1] if len(sys.argv) > 1 else 'dev'
ui = open('ui.html').read()
eng = open('engine.js').read()
fl = open('flight.js').read()
html = ui.replace('/*__FBF_ENGINE__*/', eng).replace('/*__FBF_FLIGHT__*/', fl)
os.makedirs('build', exist_ok=True)
out = 'build/fold-build-fly_%s.html' % bid
open(out, 'w').write(html)
print(out, len(html), 'bytes')
