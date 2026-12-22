// The game's own loop in headless Chrome on the software GPU (build 158): parts come off the plane, and after Home the spider builds back to the last size.
// Usage: node tools/page_take.js build/fold-build-fly_bNNN.html OUTDIR [parts to take off, 120]
// The run: a cruise of the game's plane; a super build until the plane is whole; the spider held; the last parts that she built come off again, one a step, in the reverse of her order
// (so a square comes off before its sticks, and a stick that brought a joint comes off last at that joint); a second of flight; then Home, a touch, and her way back to the last size.
// It prints the numbers at each stop and writes a picture.
'use strict';
const path = require('path'), fs = require('fs'), zlib = require('zlib'), { open } = require(path.join(__dirname, '..', 'test', 'browser.js'));
function png(w, h, rgba) { // a PNG from 8-bit RGBA rows
  const crcT = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c; }
  const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
async function main() {
  const file = process.argv[2], dir = process.argv[3] || '.', K = +(process.argv[4] || 120), t0 = Date.now(), B = await open(file, { width: 360, height: 640 }), P = B.page;
  const secs = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
  const look = async (tag, pic) => {
    const r = await P.evaluate(async (pic) => {
      const G = window.__fbf.G, S = G.Sp, St = G.St, o = FBF.ring.at(G.ring, G.ring.newest), f = G.ring.f; let gone = 0, nb = 0, dmg = 0, noPaper = 0, joins = 0, takes = 0;
      for (let j = 0; j < St.n; j++) if (G.Sx.gone[j]) gone++; for (let k = 0; k < St.nS; k++) { if (G.Sx.mrk[k] & 64) nb++; else if (G.Sx.mrk[k]) dmg++; } for (let q = 0; q < St.nQ; q++) if (G.Sx.mrk[St.nS + q] === 255) noPaper++;
      for (let t = 0; t < G.I.n; t++) { if (G.I.v[t * 4] === 7) joins++; if (G.I.v[t * 4] === 8) takes++; }
      const out = { k: G.C.k, status: document.getElementById('status').textContent.replace(/Pull a trailing edge[^.]*\. Tap the plane twice[^.]*\. Flaps[^.]*\. /, ''), speed: +Math.hypot(f[o + 4], f[o + 5], f[o + 6]).toFixed(2), sink: +(-f[o + 6]).toFixed(2), grams: +(f[o] * 1000).toFixed(2), joins: joins, takes: takes, built: S.built, left: S.left, back: S.back, readStep: G.Sx.step, gen: G.Sx.gen, gone: gone, notBuilt: nb, damaged: dmg, squaresOff: noPaper, pieces: G.Sx.count, bad: G.nonFinite, stamps: G.badStamps,
        lv: FBF.lvjob.since(G.J, 0).length, la: FBF.lvjob.since(G.La, 0).length };
      if (pic) { const g = await window.__fbf.grab(), px = new Uint8Array(g.w * g.h * 4), bgr = String(g.fmt).indexOf('bgra') === 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const a = y * g.bpr + x * 4, b = (y * g.w + x) * 4; px[b] = g.data[a + (bgr ? 2 : 0)]; px[b + 1] = g.data[a + 1]; px[b + 2] = g.data[a + (bgr ? 0 : 2)]; px[b + 3] = 255; }
        let bin = ''; for (let t = 0; t < px.length; t += 8192) bin += String.fromCharCode.apply(null, px.subarray(t, t + 8192)); out.w = g.w; out.h = g.h; out.png = btoa(bin); }
      return out;
    }, !!pic);
    if (r.png) { fs.writeFileSync(path.join(dir, pic + '.png'), png(r.w, r.h, Buffer.from(r.png, 'base64'))); delete r.png; delete r.w; delete r.h; }
    console.log(tag + ' (' + secs() + '): ' + JSON.stringify(r)); return r;
  };
  const until = (fn, arg) => P.waitForFunction(fn, arg, { timeout: 1500000, polling: 500 });
  console.log('the page started in ' + secs() + ': ' + await P.evaluate(() => document.getElementById('status').textContent.slice(0, 90)));
  await P.evaluate(() => { const G = window.__fbf.G; G.C.paused = false; FBF.inputs.push(G.I, 2, 0, 0, 0, performance.now()); }); // the touch that starts the cruise
  await until(() => window.__fbf.G.C.k >= 20);
  await P.evaluate(() => { const G = window.__fbf.G, pk = G.Wn.pk; pk.sticks = 5000; pk.paper = 5000; pk.bands = Math.max(pk.bands, 5000); G.Sp.charge = 1; FBF.spider.superBuild(G.Sp, G.C.k); }); // (build 204: the inventory holds every part, and the bands carry the whole plane)
  await until(() => { const G = window.__fbf.G, m = G.Sx.mrk; let open = 0; for (let p = 0; p < m.length; p++) if (m[p] !== 0) open++; return open === 0 && G.Sp.left === 0; }); // whole, as the newest read shows it
  const whole = await look('whole', 'take_1_whole');
  const sent = await P.evaluate((K) => { // her last K parts come off again, one a step, the newest first
    const G = window.__fbf.G, I = G.I, parts = []; G.Sp.hold = 1e9; G.Sp.until = -1;
    for (let t = 0; t < I.n; t++) if (I.v[t * 4] === 7) parts.push(I.v[t * 4 + 1]);
    const list = parts.slice(-K).reverse(), s0 = G.C.k + 20; let ok = 0; for (let i = 0; i < list.length; i++) if (FBF.inputs.insert(I, s0 + i, 8, list[i], 0, 0)) ok++;
    return { from: s0, to: s0 + list.length - 1, sent: ok, sticks: list.filter((p) => p < G.St.nS).length };
  }, K);
  console.log('takes: ' + JSON.stringify(sent));
  await until((k) => window.__fbf.G.C.k >= k, sent.to + 4);
  await look('just after the last take');
  await until((k) => { const G = window.__fbf.G, g = G.ring.u[FBF.ring.at(G.ring, Math.max(0, G.C.k - FBF.TIME.lag)) + 24]; return G.C.k >= k && G.Sx.step > k - 130 && G.Sx.want === g && G.reads.every((r) => !r.busy); }, sent.to + 130); // a second on, and the CPU holds the read of the newest generation (build 159: a read after the last take, where build 158 asked for a read in the last 100 steps, which a small plane's short search never gave)
  const small = await look('a second after the takes', 'take_2_small');
  await P.evaluate(() => { const G = window.__fbf.G; G.Sp.hold = 0; FBF.inputs.push(G.I, 4, 0, 0, 0, performance.now()); }); // Home
  await until(() => window.__fbf.G.K[0] === 0);
  const home = await look('at home');
  await P.evaluate(() => { const G = window.__fbf.G; FBF.inputs.push(G.I, 2, 0, 0, 0, performance.now()); }); // the touch that starts the next cruise
  await until((k) => window.__fbf.G.K[0] === 1 && window.__fbf.G.C.k >= k, home.k + 30);
  await look('the next cruise, 30 steps on');
  await until(() => !window.__fbf.G.Sp.back);
  const backK = await look('back at the last size, by her own count');
  await until((k) => window.__fbf.G.C.k >= k, backK.k + 150); // (no read comes once the plane is whole and the search ended, so the stop is a step count alone)
  const end = await look('a second later, by the newest read', 'take_3_back');
  const okTake = small.takes === sent.sent && small.squaresOff + small.notBuilt === K + (small.notBuilt - sent.sticks) && small.damaged === 0 && small.bad === 0 && small.gone > 0 && small.pieces >= 1;
  console.log('the takes: ' + sent.sent + ' parts came off, ' + small.gone + ' joints went with them, ' + small.damaged + ' damaged sticks, the plane ' + whole.grams + ' g then ' + small.grams + ' g');
  console.log('the way back: ' + (end.notBuilt === 0 && end.squaresOff === 0 && end.damaged === 0 ? 'whole again' : 'NOT whole: ' + end.notBuilt + ' sticks and ' + end.squaresOff + ' squares open, ' + end.damaged + ' damaged') + ', ' + (backK.k - home.k) + ' steps after Home');
  console.log('page errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none'));
  console.log(okTake && end.notBuilt === 0 && end.squaresOff === 0 && end.damaged === 0 && B.errors.length === 0 ? 'RIGHT' : 'CHECK');
  await B.browser.close();
}
main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
