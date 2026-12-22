// The plane's forms in the game's own loop, in headless Chrome on the software GPU (build 205; it takes the place of build 158's page_take.js). A cruise in the sky from the start plane, with an inventory that holds every part and bands
// for every engine, and a speed build that does not end: the spider goes from form to form, up to the form LAST. At each change it prints the step, the plane's numbers and what the newest read shows, and at the end the plane as the
// GPU holds it stands against that form's image (proc/grown.js's image), part by part. Then Home, a touch, and her way back to the last size, against the same image.
// Usage: [SCREEN=160x240] node tools/page_forms.js build/fold-build-fly_bNNN.html OUTDIR [LAST, 4] (about 0.3 s a step here: form 2 by step 1100, form 4 by step 2400)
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
  const file = process.argv[2], dir = process.argv[3] || '.', LAST = +(process.argv[4] || 4), SC = (process.env.SCREEN || '160x240').split('x').map(Number), t0 = Date.now(), B = await open(file, { width: SC[0], height: SC[1] }), P = B.page, secs = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
  const look = async (tag, pic, form) => {
    const r = await P.evaluate(async (a) => {
      const G = window.__fbf.G, S = G.Sp, St = G.St, o = FBF.ring.at(G.ring, G.ring.newest), f = G.ring.f, im = a.form === null ? null : FBF.grown.image(St, FBF.grown.whole(St, a.form), a.form); let diff = 0, who = '', jd = 0, dmg = 0;
      if (im) { for (let p = 0; p < G.Sx.mrk.length; p++) { const x = G.Sx.mrk[p], y = im.mrk[p], q = p >= St.nS, there = q ? x !== 255 : (x & 64) === 0, want = y === 0; if (there !== want) { diff++; if (who.length < 80) who += ' ' + p; } else if (there && x !== 0) dmg++; } for (let i = 0; i < St.n; i++) if ((G.Sx.gone[i] !== 0) !== (im.gone[i] !== 0)) jd++; }
      const qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23], out = { k: G.C.k, form: S.form, log: G.Wn.pk.form, V: +Math.hypot(f[o + 4], f[o + 5], f[o + 6]).toFixed(2), sink: +(-f[o + 6]).toFixed(2), roll: +(Math.atan2(-2 * (qx * qz - qw * qy), 1 - 2 * (qx * qx + qy * qy)) * 57.3).toFixed(1), grams: +(f[o] * 1000).toFixed(1), readGrams: +(G.Sx.M * 1000).toFixed(1), joints: G.Sx.nOn, pieces: G.Sx.count, built: S.built, took: S.took, eng: G.Wn.pk.eng, split: +G.K[41].toFixed(2), lever: +G.K[31].toFixed(2), pull: +(G.K[32] * 1000).toFixed(0), sticks: G.Wn.pk.sticks, paper: G.Wn.pk.paper, step: G.Sx.step, bad: G.nonFinite };
      if (im) { out.wrongParts = diff; out.who = who; out.wrongJoints = jd; out.damaged = dmg; out.imageGrams = +(im.M * 1000).toFixed(1); }
      if (a.pic) { const g = await window.__fbf.grab(), px = new Uint8Array(g.w * g.h * 4), bgr = String(g.fmt).indexOf('bgra') === 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = y * g.bpr + x * 4, b = (y * g.w + x) * 4; px[b] = g.data[c + (bgr ? 2 : 0)]; px[b + 1] = g.data[c + 1]; px[b + 2] = g.data[c + (bgr ? 0 : 2)]; px[b + 3] = 255; }
        let bin = ''; for (let t = 0; t < px.length; t += 8192) bin += String.fromCharCode.apply(null, px.subarray(t, t + 8192)); out.w = g.w; out.h = g.h; out.png = btoa(bin); }
      return out; }, { pic: !!pic, form: form === undefined ? null : form });
    if (r.png) { fs.writeFileSync(path.join(dir, pic + '.png'), png(r.w, r.h, Buffer.from(r.png, 'base64'))); delete r.png; delete r.w; delete r.h; }
    console.log(tag + ' (' + secs() + '): ' + JSON.stringify(r)); return r;
  };
  const until = (fn, arg) => P.waitForFunction(fn, arg, { timeout: 2400000, polling: 500 });
  const settled = (LAST) => { const G = window.__fbf.G, S = G.Sp, St = G.St; if (S.form !== LAST || S.now !== 0 || S.back || G.Wn.pk.form !== LAST) return false; let open = 0; for (let p = 0; p < S.mrk.length; p++) { const want = (St.fmP[p] >> LAST) & 1, x = G.Sx.mrk[p], there = p < St.nS ? (x & 64) === 0 : x !== 255; if (there !== (want === 1)) open++; } return open === 0; }; // her work is done, and the newest read shows it
  console.log('the page started in ' + secs());
  await P.evaluate(() => { const G = window.__fbf.G; G.Wn.grow.glide = Object.assign({}, G.Wn.grow.glideSky, { valley: true }); G.C.paused = false; FBF.inputs.push(G.I, 2, 0, 0, 0, performance.now()); }); // the touch that starts a cruise, in the sky (valley: the page counts the engines that pull in a cruise of the valley alone: proc/main.js's pickOn)
  await until(() => window.__fbf.G.C.k >= 20);
  await P.evaluate((LAST) => { const G = window.__fbf.G, pk = G.Wn.pk; pk.sticks = 5000; pk.paper = 5000; pk.bands = 40; const c = G.Sp.carry; for (let e = 0; e < c.length; e++) c[e] = 2 * e <= LAST ? 0 : 1e9; G.Sp.charge = 1; FBF.spider.superBuild(G.Sp, G.C.k); G.Sp.until = 1e9; }, LAST);
  for (let f = 1; f <= LAST; f++) { await until((f) => window.__fbf.G.Sp.form >= f, f); await look('form ' + f + ' begins'); }
  await until(settled, LAST); const a = await look('form ' + LAST + ' stands', 'forms_1', LAST);
  await P.evaluate(() => { const G = window.__fbf.G; G.Sp.until = -1; FBF.inputs.push(G.I, 4, 0, 0, 0, performance.now()); }); // Home
  await until(() => window.__fbf.G.K[0] === 0); const home = await look('at home');
  await P.evaluate(() => { const G = window.__fbf.G; FBF.inputs.push(G.I, 2, 0, 0, 0, performance.now()); }); // the touch that starts the next cruise
  await until((k) => window.__fbf.G.K[0] === 1 && window.__fbf.G.C.k >= k, home.k + 30); await look('the next cruise, 30 steps on');
  await until(settled, LAST); const b = await look('back at the last size', 'forms_2', LAST);
  const ok = [a, b].every((r) => r.wrongParts === 0 && r.wrongJoints === 0 && r.bad === 0 && r.log === LAST) && b.sticks === home.sticks && B.errors.length === 0;
  console.log('page errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none')); console.log(ok ? 'RIGHT' : 'CHECK'); await B.browser.close();
}
main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
