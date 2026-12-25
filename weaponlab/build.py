# The weapons lab's build: it puts the lab's scripts and its plane (data/plane.json, from harvest.js) into weaponlab/shell.html and writes one HTML file, weaponlab/index.html. It reads the sound
# lab's picture (soundlab/view.js) as it is and changes nothing outside this folder.
# Usage, from the repository's folder: python3 -I weaponlab/build.py
import os, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ORDER = ['soundlab/view.js', 'weaponlab/guns.js', 'weaponlab/page.js']

def read(name):
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f:
        return f.read()

out = []
for name in ORDER:
    text = read(name)
    if '</script' in text:
        raise SystemExit(name + ' holds "</script"')
    out.append('<script>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
data = read('weaponlab/data/plane.json')
html = read('weaponlab/shell.html').replace('<!--SCRIPTS-->\n', '<script id="labdata" type="application/json">' + data + '</script>\n' + ''.join(out))
raw = html.encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(raw)
print('wrote weaponlab/index.html: ' + str(len(raw)) + ' bytes, sha256 ' + hashlib.sha256(raw).hexdigest()[:16])
