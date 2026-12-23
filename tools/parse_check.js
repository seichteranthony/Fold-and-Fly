// The parse check (spec 17: "Parse-check every build"). Usage: node tools/parse_check.js build/fold-build-fly_bNNN.html [TREE]
// 1. Each script of the built page must parse (acorn, as a classic script).
// 2. With a tree: each .js file of the tree must parse, and no comment in a .js or .wgsl file may hide code. A `//` comment that ends in `;`, `{` or `}`, or (build 185) that holds a key with a list, a list's end or a dispatch, is flagged: twice in builds 1 to 94
//    a `//` in the middle of a line hid the code after it. Comments sit at the ends of lines only.
// 3. No scope may declare two functions with one name (build 212): the later one wins with no error, and at build 212 a new function took the place of an older one, so the page did not start.
// Written again at build 156 (the first form was lost with build 155's source archive).
'use strict';
const fs = require('fs'), path = require('path');
let acorn;
for (const p of ['acorn', '/opt/npm-tools/node_modules/acorn']) { try { acorn = require(p); break; } catch (e) { acorn = null; } } // a new workspace may keep acorn elsewhere: change only this line
if (!acorn) { console.log('parse check: acorn is not here'); process.exit(2); }

function hides(text) { const t = text.trim(); return /[;{}]$/.test(t) || /\w+: \['|'\w*'\],|go\('/.test(t); } // a comment that may hide code: it ends as a statement or a block does, or (build 185) it holds a key with a list, a list's end or a dispatch, as when a comment set in a line's middle swallowed a kernel's entry (builds 182, 183 and 185)
function twice(node, name, bad) { // two functions with one name in one block
  if (!node || typeof node !== 'object') return; if (Array.isArray(node)) { for (const q of node) twice(q, name, bad); return; } if (typeof node.type !== 'string') return;
  if (node.type === 'Program' || node.type === 'BlockStatement') { const seen = new Set(); for (const q of node.body) if (q.type === 'FunctionDeclaration') { if (seen.has(q.id.name)) bad.push(name + ': two functions with the name ' + q.id.name); seen.add(q.id.name); } }
  for (const k in node) if (k !== 'type' && k !== 'start' && k !== 'end') twice(node[k], name, bad);
}
function parseJs(src, name, bad, flags) {
  const comments = []; let ast = null;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', onComment: (block, text, start) => { if (!block) comments.push({ text: text, start: start }); } }); }
  catch (e) { bad.push(name + ': ' + e.message); return; }
  if (flags) twice(ast, name, bad);
  if (flags) for (const c of comments) if (hides(c.text)) { const line = src.slice(0, c.start).split('\n').length; flags.push(name + ':' + line + ': //' + c.text.slice(0, 70)); }
}
function walk(dir, out) {
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f), st = fs.statSync(p);
    if (st.isDirectory()) { if (f !== 'build' && f !== 'port' && f !== 'docs' && f !== 'node_modules' && f[0] !== '.') walk(p, out); } // build: made files; port: build 94's own code; docs: no code
    else if (/\.(js|wgsl)$/.test(f)) out.push(p);
  }
  return out;
}

const page = process.argv[2], tree = process.argv[3];
if (!page) { console.log('usage: node tools/parse_check.js PAGE [TREE]'); process.exit(2); }
const html = fs.readFileSync(page, 'utf8'), bad = [], flags = [];
const scripts = []; { const re = /<script>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html)) !== null) scripts.push(m[1]); }
scripts.forEach((s, i) => { const m = /\/\/ ---- file: (\S+)/.exec(s); parseJs(s, 'script ' + (i + 1) + (m ? ' (' + m[1] + ')' : ''), bad, null); });
let files = [];
if (tree) {
  files = walk(tree, []);
  for (const p of files) {
    const src = fs.readFileSync(p, 'utf8'), rel = path.relative(tree, p);
    if (/\.js$/.test(p)) parseJs(src, rel, bad, flags);
    else src.split('\n').forEach((ln, i) => { const at = ln.indexOf('//'); if (at >= 0 && hides(ln.slice(at + 2))) flags.push(rel + ':' + (i + 1) + ': ' + ln.slice(at, at + 72)); }); // WGSL has no strings, so the first // starts a comment
  }
}
console.log('parse check: ' + (scripts.length - bad.filter((b) => b.startsWith('script')).length) + ' of ' + scripts.length + ' scripts' + (tree ? ', ' + files.length + ' source files, ' + flags.length + ' comments that may hide code' : ''));
for (const b of bad) console.log('  PARSE ERROR ' + b);
for (const f of flags) console.log('  COMMENT ' + f);
process.exit(bad.length || flags.length ? 1 : 0);
