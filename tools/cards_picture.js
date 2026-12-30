// The cards as a picture, with no page: node tools/cards_picture.js OUT.svg. Every card of the game, by its tier, and one that is charred.
const fs = require('fs'), F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/shots.js', 'proc/gunlook.js', 'proc/gunner.js', 'proc/rocket.js', 'proc/weigh.js', 'proc/cards.js', 'proc/cardview.js', 'proc/cardhand.js']);
const C = F.cards, V = F.cardview, L = []; let k = 7; const dice = () => (k = (k * 16807) % 2147483647) / 2147483647, D = C.make();
for (let r = 0; r < C.GRADE.length; r++) for (const kind in C.KINDS) if (C.KINDS[kind].sizes[r]) L.push(C.card(D, kind, r, L.length % 3 ? null : dice));
L.push(Object.assign(C.card(D, 'rocket', 1, null), { burn: true })); L[1].lives = 2; const n = 5, w = 216, h = 306;
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n * w + 16) + ' ' + (Math.ceil(L.length / n) * h + 16) + '" width="' + (n * w + 16) + '">' + V.defs().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '<rect width="100%" height="100%" fill="#f7f4ec"/>' + L.map((c, i) => '<g transform="translate(' + (16 + w * (i % n)) + ' ' + (16 + h * Math.floor(i / n)) + ')">' + V.face(c, F.cardhand.facts(c, i === 0 ? { n: 3, of: 4 } : {})).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>').join('') + '</svg>';
fs.writeFileSync(process.argv[2], svg); console.log('wrote ' + process.argv[2] + ', ' + L.length + ' cards');
