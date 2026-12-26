# The page of the one-move lab: shell.html with page.js and run.js in it, as index.html beside moves.bin. Usage: python3 -I builderlab/moves/build.py
import os, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(HERE, n), 'rb').read()
js = read('page.js') + b'\n' + read('run.js')
out = read('shell.html').replace(b'{{V}}', hashlib.sha256(read('moves.bin')).hexdigest()[:10].encode()).replace(b'{{JS}}', js)
open(os.path.join(HERE, 'index.html'), 'wb').write(out)
print('index.html', len(out) // 1024, 'KB')
