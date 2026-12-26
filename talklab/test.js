// The talk's own check, without a GPU and without the page: node talklab/test.js   (some 0.2 s)
'use strict';
const path = require('path'), at = (p) => path.join(__dirname, p); globalThis.FBF = {}; for (const f of ['../render/quill.js', 'letters.js', 'bubble.js', 'talk.js']) require(at(f));
const F = globalThis.FBF, T = F.talk, L = F.letters, src = require('fs').readFileSync(at('lab.js'), 'utf8'); let bad = 0, n = 0; const ok = (t, v) => { n++; if (!v) { bad++; console.log('FAIL ' + t); } };

// ---- The lines: each letter can be drawn, and no line needs more than two bubbles
const LINES = eval('(' + src.match(/const LINES = (\{[\s\S]*?\});/)[1] + ')'), BOTH = eval(src.match(/const BOTH = (\[[\s\S]*?\]);/)[1]), all = Object.values(LINES).flat().concat(BOTH.map((b) => b[1]));
for (const t of all) { for (const c of t) ok('letter ' + JSON.stringify(c), c === ' ' || L.glyph(c)); ok('two bubbles at the most: ' + t, F.bubble.pages(t).length <= 2); }
const long = 'This is a rather long speech, and nobody asked for it. It goes on for a while. Then it goes on some more, because Pip enjoys the numbers. In the end the plane lands.', pg = F.bubble.pages(long);
ok('a long speech takes more bubbles', pg.length > 1); ok('and loses no word', pg.join(' ').split(/\s+/).join(' ') === long);
for (const wide of [360, 412, 835]) for (const chest of [false, true]) for (const t of all) { const v = (F.bubble.draw(t, [wide - 94, 67], { wide: wide, chest: chest, s: 3, tap: true }).match(/d="M([^"]*)Z" fill="#f7f4ec"/) || [])[1].split('L').map((p) => p.split(' ').map(Number)); ok('on the screen, ' + wide + ' px: ' + t, v.every((p) => p[0] >= 0 && p[0] <= wide && p[1] >= 0)); }

// ---- Who talks when
let now = 0, held = false, shown = []; const E = { on: true, warn: false, wide: 412, left: 252, size: [160, 120], chest: false }, there = { a: true, b: true }; F.bubble.show = (t) => shown.push(t); F.bubble.hide = F.bubble.name = () => {}; T.on.hold = (v) => { held = v; };
for (const id of ['a', 'b']) T.cast(id, { see: (o) => { o.mouth[0] = id === 'a' ? 1 : -1; return there[id]; } }); const run = (s) => { for (let i = 0; i < s * 60; i++) { now += 1 / 60; T.tick(now, E); } }, fresh = () => { T.stop(); E.warn = false; E.on = true; there.a = there.b = true; T.S.stops = false; run(2); shown = []; };
fresh(); ok('a line is taken', T.say('a', 'Hello.')); ok('and a second one is not', !T.say('b', 'Me too.')); run(0.2); ok('the viewport goes first', !shown.length); run(0.3); ok('then the bubble opens', shown.length === 1); run(3); ok('and it closes by itself', !T.S.id && !T.S.open);
fresh(); E.warn = true; run(0.1); ok('no line while a bird warns', !T.say('a', 'Hello.')); T.scene([['a', 'One.'], ['b', 'Two.']]); run(3); ok('a scene waits for the bird', !shown.length); E.warn = false; run(1); ok('and comes after it', shown.join() === 'One.'); E.warn = true; run(0.1); ok('a bird that warns closes the bubble', !T.S.open); E.warn = false; run(1); ok('and the same line comes again', shown.join() === 'One.,One.'); run(7); ok('then the next one', shown.join() === 'One.,One.,Two.' && !T.S.id);
fresh(); T.say('a', 'Hello.'); run(0.5); E.warn = true; run(0.1); E.warn = false; run(2); ok('a single line does not come again', shown.length === 1 && !T.S.id);
fresh(); T.say('a', 'Hello.'); run(1); E.wide = 835; run(0.1); ok('a phone that turns gets the bubble at its new place', shown.length === 2 && T.S.open); E.wide = 412; run(0.1); T.stop();
fresh(); T.say('a', 'Hello.'); run(0.5); there.a = false; run(0.1); ok('who leaves stops talking', !T.S.id); ok('who is not there cannot talk', !T.say('a', 'Hello.'));
fresh(); T.say('a', 'Hello.'); run(0.5); T.stop(); T.say('b', 'Me.'); run(0.7); ok('after a stop the next one need not wait for the old line to end', shown.join() === 'Hello.,Me.');
fresh(); T.say('a', 'Hello.'); run(0.5); E.on = false; run(0.1); ok('no viewport, no talk', !T.S.id);
fresh(); T.S.stops = true; T.scene([['a', 'One.'], ['b', 'Two.']]); run(0.1); ok('a talk stops the game', held); run(20); ok('and waits for a tap', T.S.open && shown.length === 1); T.tap(); run(2); ok('a tap brings the next bubble', shown.length === 2 && held); T.tap(); run(1); ok('and the last tap lets the game go on', !held && !T.S.id); T.scene([['a', 'One.']]); run(1); T.stop(); ok('a stop lets it go on too', !held);

// ---- The viewport's eye: it comes back to where it was, and the mouth stands in one place
fresh(); const e0 = [3, -4, 2, 0, 0.5, 0, 0.6, 4 / 3], e = Float64Array.from(e0), step = (s) => { let c = false; for (let i = 0; i < s * 60; i++) { now += 1 / 60; T.tick(now, E); e.set(e0); c = T.eye(e, [0, 0, 0], -100, 1 / 60); } return c; }; ok('it leaves the eye alone while nobody talks', !step(1)); T.say('a', 'Hello.'); step(1.2);
{ const u = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], fw = u([e[3] - e[0], e[4] - e[1], e[5] - e[2]]), rt = u(x(fw, [0, 0, 1])), up = x(rt, fw), m = [1 - e[0], -e[1], -e[2]], k = Math.tan(e[6] / 2) * d(m, fw), px = d(m, rt) / (k * e[7]), py = d(m, up) / k; ok('the mouth stands left of the middle and a little under it: ' + px.toFixed(3) + ', ' + py.toFixed(3), Math.abs(px + 0.175) < 0.01 && Math.abs(py + 0.12) < 0.01); }
ok('and it goes back', !step(6) && e.every((v, i) => v === e0[i]));
console.log((bad ? bad + ' of ' : 'all ') + n + ' checks ' + (bad ? 'failed' : 'passed')); process.exit(bad ? 1 : 0);
