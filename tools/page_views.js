// Pictures of single forms of the plane in the game's own view, in headless Chrome on the software GPU (build 210): each form alone in a cruise in the sky, seen from the places that the call names. It found the tail's paper on its underside.
// Usage: node tools/page_views.js build/fold-build-fly_bNNN.html OUTDIR [the forms, 0,2,4,8] [the views, each the eye's heading (rad), its height angle (rad) and its distance (m): '-2.2,0.5,1.5;-0.6,0.15,1.5;1.9,-0.35,1.5'] [the size, 540x540]
// It writes OUTDIR/form2_view0.png and so on, about 20 s a form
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
  const file = process.argv[2], dir = process.argv[3] || '.', forms = (process.argv[4] || '0,2,4,8').split(',').map(Number), views = (process.argv[5] || '-2.2,0.5,1.5;-0.6,0.15,1.5;1.9,-0.35,1.5').split(';').map((v) => v.split(',').map(Number)), SC = (process.argv[6] || '540x540').split('x').map(Number);
  const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', B = await open(file, { width: SC[0], height: SC[1] }); console.log('the page started in ' + secs());
  for (const f of forms) {
    const r = await B.page.evaluate(async (a) => {
      const M = FBF.main.internals, G = M.G, F = FBF, W = window, sleep = (ms) => new Promise((q) => setTimeout(q, ms)); G.testing = true; G.run = false; await M.idle();
      if (!W.plane0) { W.plane0 = F.grow.plane; W.frame0 = F.rig.frame; } const plane0 = W.plane0, frame0 = W.frame0; let V = null; // V: the view that the camera takes
      F.grow.plane = (s) => (s === M.WHOLE ? F.grow.form(plane0(M.GAME), a.f) : plane0(s)); await M.plant(M.WHOLE); await M.regrow(false); // the form alone, in a frame of its own
      F.rig.frame = function (e, P) { const R = frame0.apply(this, arguments); if (V) { const c = Math.cos(V[1]); e[0] = P[0] + V[2] * c * Math.cos(V[0]); e[1] = P[1] + V[2] * c * Math.sin(V[0]); e[2] = P[2] + V[2] * Math.sin(V[1]); e[3] = P[0]; e[4] = P[1]; e[5] = P[2]; } return R; };
      M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3; G.run = true; await sleep(300); F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); // the touch that starts a cruise
      const w0 = performance.now(), out = []; while (G.K[0] !== 1 && performance.now() - w0 < 20000) await sleep(20); while (G.C.k < G.K[3] + 3 && performance.now() - w0 < 60000) await sleep(50);
      for (const v of a.views) {
        V = v; await sleep(2500); const g = await W.__fbf.grab(), px = new Uint8Array(g.w * g.h * 4), bgr = String(g.fmt).indexOf('bgra') === 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = y * g.bpr + x * 4, b = (y * g.w + x) * 4; px[b] = g.data[c + (bgr ? 2 : 0)]; px[b + 1] = g.data[c + 1]; px[b + 2] = g.data[c + (bgr ? 0 : 2)]; px[b + 3] = 255; }
        let bin = ''; for (let t = 0; t < px.length; t += 8192) bin += String.fromCharCode.apply(null, px.subarray(t, t + 8192)); out.push({ w: g.w, h: g.h, png: btoa(bin) });
      }
      G.run = false; await M.idle(); F.grow.plane = plane0; F.rig.frame = frame0; return out;
    }, { f: f, views: views });
    r.forEach((o, i) => fs.writeFileSync(path.join(dir, 'form' + f + '_view' + i + '.png'), png(o.w, o.h, Buffer.from(o.png, 'base64')))); console.log('form ' + f + ': ' + r.length + ' pictures, ' + secs());
  }
  console.log('page errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none')); await B.browser.close();
}
main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
