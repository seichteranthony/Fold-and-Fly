// The weapons lab's plane: the game's own matchstick plane in its last form (five engines and the whole cabin), from proc/grow.js and proc/frame.js as they are, at rest. Writes weaponlab/data/plane.json.
// Usage, from the repository's folder: node weaponlab/harvest.js
const F = require('../tools/lab_load.js')(undefined, ['proc/grown.js']), fs = require('fs'), path = require('path');
const B = F.grow.plane('matchstick plane'), St = F.frame.make(F.grow.form(B, 8)), r = (v) => Math.round(v * 1e5) / 1e5;
const pos = []; for (let i = 0; i < St.n; i++) pos.push(r(St.pos[i * 4]), r(St.pos[i * 4 + 1]), r(St.pos[i * 4 + 2]));
const PARTS = [], st = [], part = []; for (let k = 0; k < St.nS; k++) { const p = St.part[k]; let c = PARTS.indexOf(p); if (c < 0) { c = PARTS.length; PARTS.push(p); } st.push(St.lnk[k * 4], St.lnk[k * 4 + 1]); part.push(c); }
const sq = []; for (let q = 0; q < St.nQ; q++) for (const e of [0, 1, 3, 2]) sq.push(St.sq[q * 8 + e]); // each square's corners in turn round it
const wing = new Set(); for (let k = 0; k < St.nS; k++) if (St.part[k] === 'wing') { wing.add(St.lnk[k * 4]); wing.add(St.lnk[k * 4 + 1]); }
const top = (x, y) => { let z = -1; for (const j of wing) if (Math.hypot(St.pos[j * 4] - x, St.pos[j * 4 + 1] - y) < 0.03) z = Math.max(z, St.pos[j * 4 + 2]); return r(z); }; // the wing's top under a place, from its joints within 30 mm
const seats = [[-0.144, 0.02], [0.144, 0.02]].map(([x, y]) => [x, y, top(x, y)]);
fs.writeFileSync(path.join(__dirname, 'data', 'plane.json'), JSON.stringify({ form: 8, pos: pos, st: st, part: part, parts: PARTS, sq: sq, props: St.props.map((p) => p[0]), seats: seats }));
console.log('joints ' + St.n + ', sticks ' + St.nS + ', squares ' + St.nQ + ', seats ' + JSON.stringify(seats));
