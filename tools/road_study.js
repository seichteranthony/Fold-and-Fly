// The road's own numbers (build 202), in node with no page, in a few seconds: for each seed over L m of the valley, the road's crossings (the station and the place), the bridges' length, its
// sideways pace (m across a m along), its sharpest turn, its least gap to the channel's bank off a bridge, the length where its middle stands past the floor's edge (a shelf in the wall), and
// its distance from the stream's middle. Usage: node tools/road_study.js 1,2,3 20000
const path = require('path'), root = path.join(__dirname, '..');
for (const f of ['shared/build.js', 'shared/consts.js', 'shared/layout.js', 'shared/phys.js', 'shared/vec.js', 'proc/mount.js', 'proc/valley.js', 'proc/road.js', 'proc/ground.js', 'proc/farm.js']) require(path.join(root, f));
const Vy = FBF.valley, seeds = (process.argv[2] || '1').split(',').map(Number), L = +(process.argv[3] || 20000);
for (const seed of seeds) {
  const V = Vy.make(seed, 1, [0, 0, 0]); let last = null, xs = [], br = 0, n = 0, rate = 0, turnR = Infinity, atR = 0, gap = Infinity, atG = 0, cut = 0, dist = [], hprev = null, h2 = null;
  for (let s = 0; s <= L; s += 2) { const r = Vy.road(V, s), a = Vy.axis(V, s); n++; if (r.kind === 2) br++; if (last) { rate = Math.max(rate, Math.abs(r.u - last.u) / 2); if (r.side !== last.side) xs.push(s + ':' + a.name); }
    if (Math.abs(r.u) > (r.u >= 0 ? a.Wl : a.Wr)) cut++; const e = Math.abs(r.u - r.cc) - a.w / 2 - Vy.ROAD.w / 2; if (r.kind !== 2) { if (e < gap) { gap = e; atG = s; } } dist.push(Math.abs(r.u - r.cc));
    if (hprev && h2) { const d1x = r.x - hprev.x, d1y = r.y - hprev.y, d0x = hprev.x - h2.x, d0y = hprev.y - h2.y, l1 = Math.hypot(d1x, d1y), l0 = Math.hypot(d0x, d0y), cr = Math.abs(d0x * d1y - d0y * d1x) / (l0 * l1), ang = Math.asin(Math.min(1, cr)); if (ang > 1e-9) { const R = 0.5 * (l0 + l1) / ang; if (R < turnR) { turnR = R; atR = s; } } }
    h2 = hprev; hprev = r; last = r; }
  dist.sort((a, b) => a - b);
  console.log('seed', seed, 'crossings', xs.length, xs.slice(0, 8).join(' '), '| bridge', (br * 2) + ' m', '| max rate', rate.toFixed(2), '| sharpest turn R', turnR.toFixed(1), 'm at', atR, '| least gap off a bridge', gap.toFixed(2), 'at', atG, '| cut', (cut * 2) + ' m', '| from the stream: median', dist[dist.length >> 1].toFixed(1), 'p90', dist[Math.floor(dist.length * 0.9)].toFixed(1));
}
