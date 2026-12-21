// sections.js: the valley's cross-sections from valley.js, as one SVG (380 wide) for the chat. Usage: node sections.js OUT.svg [local]
'use strict';
const V = require('./valley.js'), fs = require('fs');
const out = process.argv[2], local = process.argv[3] === 'local';
const SEED = 7, S = 1421.8; // the bend's apex: the left (inner) side gentle, the right (outer) side steep
const INK = '#2C2C2C', EARTH = '#E8DDC7', WATER = '#A9C8D8', LEAF = '#3B6D11', TRUNK = '#5E5E5E', FIELD = '#C9B98F';
const X0 = 20, X1 = 360;
const panels = [
  { type: 'crevasse', title: 'Crevasse: hard rock, a straight stream', half: 40, E: 1 },
  { type: 'farm', title: 'Farm valley: terraces inside the bend', E: 2 },
  { type: 'canyon', title: 'Canyon: cliffs and benches by rock layer', E: 2 },
  { type: 'wide', title: 'Wide valley: a small winding stream', E: 2 }
];
let svg = ['<text class="ts" x="20" y="14">Looking downstream, where the valley bends left</text>'], y = 26;
const f1 = (v) => Math.round(v * 10) / 10;
function profile(Vv, u0, u1, n) { const r = []; for (let k = 0; k <= n; k++) { const u = u1 + (u0 - u1) * k / n; r.push(Object.assign({ u: u }, V.height(Vv, S, u))); } return r; } // from the image's left (+u) to its right
function extent(Vv) { let l = 0, r = 0; for (let u = 0; u < 900; u += 1) if (V.height(Vv, S, u).kind !== 'rim') l = u; for (let u = 0; u > -900; u -= 1) if (V.height(Vv, S, u).kind !== 'rim') r = u; return [l, r]; }
for (const P of panels) {
  const Vv = V.make(SEED, [[P.type, 3200]]), ex = extent(Vv);
  let ul, ur; if (P.half) { ul = P.half; ur = -P.half; } else { const m = 0.12 * (ex[0] - ex[1]); ul = ex[0] + m; ur = ex[1] - m; }
  const sx = (X1 - X0) / (ul - ur), pr = profile(Vv, ur, ul, 680);
  let zmin = Infinity, zmax = -Infinity; for (const p of pr) { zmin = Math.min(zmin, p.z); zmax = Math.max(zmax, p.z); }
  const sz = sx * P.E, top = y + 22, h = (zmax - zmin) * sz + 4, base = top + h + 8;
  svg.push(`<text class="ts" x="${X0}" y="${y + 12}">${P.title}</text>`);
  const pts = pr.map((p) => [X0 + (ul - p.u) * sx, top + 2 + (zmax - p.z) * sz]);
  pts.forEach((q, k) => { pr[k].x = q[0]; pr[k].y = q[1]; });
  svg.push(`<path d="M${f1(pts[0][0])} ${f1(base)} ${pts.map((q) => 'L' + f1(q[0]) + ' ' + f1(q[1])).join(' ')} L${f1(pts[pts.length - 1][0])} ${f1(base)} Z" fill="${EARTH}" stroke="none"/>`);
  // water: the channel filled to 0.2 of its depth under the floor
  let wpath = ''; for (let k = 0; k < pr.length; k++) if (pr[k].kind === 'water') { const wl = top + 2 + (zmax - (Vv.z0[Math.round(S / Vv.DS)] - 0.15)) * sz; if (pr[k].y > wl) wpath += `M${f1(pr[k].x)} ${f1(wl)} L${f1(pr[k].x)} ${f1(pr[k].y)} `; }
  if (wpath) svg.push(`<path d="${wpath}" stroke="${WATER}" stroke-width="${Math.max(1, sx * 0.6)}" fill="none"/>`);
  // the ground's line: cliffs in a heavier stroke
  let seg = [], kind = null; const flush = () => { if (seg.length > 1) svg.push(`<polyline points="${seg.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ')}" fill="none" stroke="${INK}" stroke-width="${kind === 'cliff' ? 2.2 : 1.1}" stroke-linejoin="round" stroke-linecap="round"/>`); };
  for (let k = 0; k < pr.length; k++) { const c = pr[k].kind === 'cliff' ? 'cliff' : 'line'; if (c !== kind) { flush(); seg = seg.length ? [seg[seg.length - 1]] : []; kind = c; } seg.push([pr[k].x, pr[k].y]); }
  flush();
  // trees, about 12 m tall, so the scale reads
  for (let k = 0; k < pr.length; k++) { const p = pr[k];
    if (p.kind === 'rim' || p.kind === 'water' || p.kind === 'cliff' || p.kind === 'farm' || p.slope > 32) continue;
    const step = Math.max(1, Math.round(7 / ((ul - ur) / 680))); if (k % step) continue;
    if (V.hash2(k, 3, SEED + P.type.length) > Vv.trees[Math.round(S / Vv.DS)] * 1.1) continue;
    const H = (10 + 6 * V.hash2(k, 9, SEED)) * sz, r = Math.max(1.2, 0.22 * H);
    svg.push(`<line x1="${f1(p.x)}" y1="${f1(p.y)}" x2="${f1(p.x)}" y2="${f1(p.y - H + r)}" stroke="${TRUNK}" stroke-width="0.8"/><ellipse cx="${f1(p.x)}" cy="${f1(p.y - H + r)}" rx="${f1(r * 0.8)}" ry="${f1(r)}" fill="${LEAF}"/>`); }
  // a scale bar under the drawing
  const bar = P.type === 'crevasse' ? 10 : 100, bx = X1 - bar * sx;
  svg.push(`<line x1="${f1(bx)}" y1="${f1(base + 4)}" x2="${X1}" y2="${f1(base + 4)}" stroke="${INK}" stroke-width="1"/><text class="ts" x="${f1(bx - 6)}" y="${f1(base + 8)}" text-anchor="end">${bar} m${P.E > 1 ? ', heights 2x' : ''}</text>`);
  P.pr = pr; P.Vv = Vv; P.sx = sx; P.ul = ul; P.ur = ur;
  y = base + 22;
}
// the farm terraces, close: 1 to 1, on the inner (left) wall
{ const P = panels[1], Vv = P.Vv; let uf = null; const zb = Vv.z0[Math.round(S / Vv.DS)]; for (let u = 0; u < 600; u += 0.5) { const hh = V.height(Vv, S, u); if (hh.kind === 'farm' && hh.z - zb > 6) { uf = u; break; } } // above the river terrace
  if (uf !== null) { const u0 = uf - 16, u1 = uf + 34, n = 600, pr = []; for (let k = 0; k <= n; k++) { const u = u1 + (u0 - u1) * k / n; pr.push(Object.assign({ u: u }, V.height(Vv, S, u))); }
    let zmin = Infinity, zmax = -Infinity; for (const p of pr) { zmin = Math.min(zmin, p.z); zmax = Math.max(zmax, p.z); }
    const sx = (X1 - X0) / (u1 - u0), sz = sx, top = y + 22 + 6 * sz, h = (zmax - zmin) * sz + 4, base = top + h + 8; // room for the house
    svg.push(`<text class="ts" x="${X0}" y="${y + 12}">Farm terraces, close: benches with 1.5 m risers</text>`);
    const pts = pr.map((p) => [X0 + (u1 - p.u) * sx, top + 2 + (zmax - p.z) * sz]);
    svg.push(`<path d="M${f1(pts[0][0])} ${f1(base)} ${pts.map((q) => 'L' + f1(q[0]) + ' ' + f1(q[1])).join(' ')} L${f1(pts[pts.length - 1][0])} ${f1(base)} Z" fill="${EARTH}" stroke="none"/>`);
    svg.push(`<polyline points="${pts.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ')}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`);
    // a farmhouse on the widest tread
    let best = null, run = 0, startK = 0; for (let k = 1; k < pr.length; k++) { const flat = Math.abs(pr[k].z - pr[k - 1].z) < 0.02; if (flat) { run++; if (!best || run > best.run) best = { run: run, k: Math.round((startK + k) / 2) }; } else { run = 0; startK = k; } }
    if (best) { const q = pts[best.k], hw = 3.5 * sx, hh = 3 * sz; svg.push(`<path d="M${f1(q[0] - hw)} ${f1(q[1])} L${f1(q[0] - hw)} ${f1(q[1] - hh)} L${f1(q[0])} ${f1(q[1] - hh - 1.6 * sz)} L${f1(q[0] + hw)} ${f1(q[1] - hh)} L${f1(q[0] + hw)} ${f1(q[1])} Z" fill="#F7F3EA" stroke="${INK}" stroke-width="1"/>`); }
    const bx = X1 - 10 * sx; svg.push(`<line x1="${f1(bx)}" y1="${f1(base + 4)}" x2="${X1}" y2="${f1(base + 4)}" stroke="${INK}" stroke-width="1"/><text class="ts" x="${f1(bx - 6)}" y="${f1(base + 8)}" text-anchor="end">10 m, heights 1x</text>`);
    y = base + 22; } }
const H = Math.ceil(y + 10);
const style = local ? '<style>.ts{font:12px sans-serif;fill:#444}</style>' : '';
const doc = `<svg width="100%" viewBox="0 0 380 ${H}" role="img" xmlns="http://www.w3.org/2000/svg"><title>Valley cross-sections from the generator's equation</title><desc>Five cross-sections that the prototype equation makes: a crevasse, a farm valley, a canyon with cliffs and benches, a wide valley with a small stream, and a close view of farm terraces with a farmhouse.</desc>${style}${local ? `<rect width="380" height="${H}" fill="#fff"/>` : ''}${svg.join('')}</svg>`;
fs.writeFileSync(out, doc);
console.log('height', H, 'bytes', doc.length);
for (const P of panels) { const ex = extent(P.Vv); console.log(P.type, 'rim left', ex[0], 'rim right', ex[1], 'depth', P.Vv.D[Math.round(S / 2)].toFixed(1), 'floor', P.Vv.Wl[Math.round(S / 2)].toFixed(1), P.Vv.Wr[Math.round(S / 2)].toFixed(1)); }
