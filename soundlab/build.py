# The sound lab's build: it puts the lab's scripts and its data (data/lab.bin) into soundlab/shell.html and writes one HTML file, soundlab/index.html. It reads six of the game's own modules as they
# are (the frame's numbers, the perf overlay, the sound's generator with the birds, the fire and the night, its thread, and the music), and proc/arms.js, which the game does not hold yet, and changes nothing outside this folder.
# Usage, from the repository's folder: python3 -I soundlab/build.py
import base64, os, re, subprocess, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ORDER = [('shared/consts.js', ''), ('proc/perf.js', ''), ('proc/sound.js', ''), ('proc/wild.js', ''), ('proc/arms.js', ''), ('proc/speaker.js', ''), ('proc/music.js', ''), ('soundlab/scene.js', ''), ('soundlab/view.js', ''), ('soundlab/guns.js', ''), ('soundlab/page.js', '')]
LAB = '8'

def read(name):
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f:
        return f.read()

out = []
for name, attr in ORDER:
    text = read(name)
    if '</script' in text:
        raise SystemExit(name + ' holds "</script"')
    out.append('<script' + attr + '>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
    if name == 'proc/perf.js':
        out.append("<script>FBF.LAB = '" + LAB + "';</script>\n")
with open(os.path.join(HERE, 'data', 'lab.bin'), 'rb') as f:
    data = base64.b64encode(f.read()).decode('ascii')
shell = read('soundlab/shell.html')
html = shell.replace('<!--SCRIPTS-->\n', '<script id="labdata" type="text/plain">' + data + '</script>\n' + ''.join(out))
raw = html.encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(raw)
print('wrote soundlab/index.html: ' + str(len(raw)) + ' bytes, sha256 ' + hashlib.sha256(raw).hexdigest()[:16])
