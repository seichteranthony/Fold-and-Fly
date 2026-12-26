# The builder lab's build: it turns PLAN.md and its pictures into one page for a phone, builderlab/index.html. It reads and writes nothing outside this folder.
# It knows the parts of Markdown that PLAN.md uses: headings, paragraphs, quotes, lists with one list inside, tables, pictures, links to this folder's own pages, bold and code.
# Usage, from the repository's folder: python3 -I builderlab/build.py
import os, re, html, base64, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
FOLD = ['What the code can do today', 'How the spider changes the plane', 'What must survive', "Tony's calls so far", 'How it comes into the game']  # these sections start closed on the page

def read(name, mode='r'):
    with open(os.path.join(HERE, name), mode, **({} if 'b' in mode else {'encoding': 'utf-8'})) as f:
        return f.read()

def text(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\[([^\]]+)\]\(([\w./-]+)\)', r'<a href="\2">\1</a>', s)
    return re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', s)

def picture(alt, name):
    data = base64.b64encode(read(name, 'rb')).decode('ascii')
    return '<img alt="' + html.escape(alt) + '" src="data:image/png;base64,' + data + '">'

def block(lines):  # the lines of one block, with no empty line in it
    first = lines[0]
    m = re.fullmatch(r'!\[(.*)\]\((.*)\)', first)
    if m:
        return picture(m[1], m[2])
    if first.startswith('> '):
        return '<blockquote>' + text(' '.join(x[2:] for x in lines)) + '</blockquote>'
    if first.startswith('|'):
        rows = [[text(c.strip()) for c in x.strip().strip('|').split('|')] for x in lines if not re.fullmatch(r'[|\s:-]+', x)]
        cell = lambda t, r: '<tr>' + ''.join('<' + t + '>' + c + '</' + t + '>' for c in r) + '</tr>'
        return '<table>' + cell('th', rows[0]) + ''.join(cell('td', r) for r in rows[1:]) + '</table>'
    if re.match(r'(- |\d+\. )', first):
        tag = 'ul' if first.startswith('- ') else 'ol'
        out, inner = [], []
        def close():
            if inner:
                out[-1] += '<ul>' + ''.join('<li>' + text(x) + '</li>' for x in inner)+ '</ul>'
                inner.clear()
        for x in lines:
            m = re.match(r'(\s*)(?:- |\d+\. )(.*)', x)
            if not m:
                raise SystemExit('a list has a line that is no item: ' + x)
            if m[1]:
                inner.append(m[2])
            else:
                close()
                out.append(text(m[2]))
        close()
        return '<' + tag + '>' + ''.join('<li>' + x + '</li>' for x in out) + '</' + tag + '>'
    return '<p>' + text(' '.join(lines)) + '</p>'

out, title, folded, seen = [], '', False, []
for part in re.split(r'\n\s*\n', read('PLAN.md').strip()):
    lines = part.split('\n')
    if lines[0].startswith('# '):
        title = lines[0][2:]
        out.append('<h1>' + text(title) + '</h1>')
    elif lines[0].startswith('## '):
        name = lines[0][3:]
        seen.append(name)
        if folded:
            out.append('</details>')
        folded = name in FOLD
        out.append('<details><summary>' + text(name) + '</summary>' if folded else '<h2>' + text(name) + '</h2>')
    else:
        out.append(block(lines))
if folded:
    out.append('</details>')
for name in FOLD:
    if name not in seen:
        raise SystemExit('PLAN.md has no section "' + name + '"')

page = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>''' + html.escape(title) + '''</title>
<style>
body { margin: 0; background: #f3eee1; color: #2b221a; font: 17px/1.5 system-ui, -apple-system, Roboto, sans-serif; }
main { max-width: 680px; margin: 0 auto; padding: 20px 16px 48px; }
h1 { font-size: 27px; line-height: 1.2; margin: 4px 0 12px; }
h2, summary { font-size: 21px; line-height: 1.25; font-weight: 700; }
h2 { margin: 32px 0 8px; padding-top: 14px; border-top: 1px solid #cdc3ac; }
details { margin: 0; border-top: 1px solid #cdc3ac; padding-bottom: 4px; }
summary { padding: 14px 0; cursor: pointer; }
h2 + *, summary + * { margin-top: 0; }
h2 + ol, h2 + ul { margin-top: 8px; }
p { margin: 10px 0; }
blockquote { margin: 12px 0; padding: 2px 0 2px 14px; border-left: 4px solid #b0201c; font-style: italic; }
ul, ol { margin: 10px 0; padding-left: 24px; }
li { margin: 7px 0; }
li ul { margin: 4px 0 12px; padding-left: 18px; }
li li { margin: 3px 0; }
img { display: block; width: 100%; height: auto; margin: 14px 0; border: 1px solid #d8cfb9; border-radius: 6px; box-sizing: border-box; }
table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 15px; }
th, td { text-align: left; vertical-align: top; padding: 7px 8px 7px 0; border-bottom: 1px solid #d8cfb9; }
code { font-size: 0.88em; overflow-wrap: anywhere; }
</style>
</head>
<body>
<main>
''' + '\n'.join(out) + '''
</main>
</body>
</html>
'''
raw = page.encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(raw)
print('wrote builderlab/index.html: ' + str(len(raw)) + ' bytes, sha256 ' + hashlib.sha256(raw).hexdigest()[:16])
