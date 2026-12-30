// The save's storage: localStorage, the one store that opens on Tony's phone page (a content: page in Chrome, where IndexedDB fails
// to open its backing store). Build 94's save used it there too. A save is binary: 15 bits go in each character, so every character
// is a plain one (0x20 to 0x801F). It writes in chunks of 64 KB, one chunk a frame (spec 14.4), into the slot that the newest save
// does not use. The header goes last and names the slot, its size and a checksum, so a save cut short leaves the one before it whole.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.store = (function () {
  'use strict';
  const PRE = 'fbf2.', CB = 61440, CC = 32768; // bytes and characters in a whole chunk: 4096 groups of 15 bytes, 8 characters each
  const U16 = new Uint16Array(CC), dec = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-16le', { ignoreBOM: true }) : null;
  const W = { buf: new Uint8Array(0), len: 0, key: '', slot: 'a', i: 0, chunks: 0, sum: 0, busy: false, res: null, longest: 0, total: 0, last: null };
  let ok = false, err = '';
  function ls() { return globalThis.localStorage; }
  function open() { // whether localStorage takes a write here
    try { const s = ls(); s.setItem(PRE + 'probe', '1'); s.removeItem(PRE + 'probe'); ok = true; } catch (e) { ok = false; err = (e && e.name ? e.name + ': ' : '') + String(e && e.message || e); }
    return Promise.resolve(ok);
  }
  function encode(src, a, b, out) { // bytes a .. b - 1 into 15-bit characters; returns the count
    let acc = 0, nb = 0, o = 0;
    for (let i = a; i < b; i++) { acc = (acc << 8) | src[i]; nb += 8; if (nb >= 15) { nb -= 15; out[o++] = ((acc >>> nb) & 0x7fff) + 0x20; acc &= (1 << nb) - 1; } }
    if (nb > 0) out[o++] = ((acc << (15 - nb)) & 0x7fff) + 0x20;
    return o;
  }
  function decode(s, dst, a, len) { // a chunk's characters back into len bytes at dst[a]
    let acc = 0, nb = 0, o = a;
    const end = a + len;
    for (let i = 0; i < s.length && o < end; i++) { acc = (acc << 15) | (s.charCodeAt(i) - 0x20); nb += 15; while (nb >= 8 && o < end) { nb -= 8; dst[o++] = (acc >>> nb) & 0xff; } acc &= (1 << nb) - 1; }
    return o - a;
  }
  function fnv(h, src, a, b) { for (let i = a; i < b; i++) h = Math.imul(h ^ src[i], 16777619) >>> 0; return h; } // FNV-1a, 32 bits
  const chunkKey = (key, slot, i) => PRE + key + '.' + slot + i;
  function header(key) { try { const h = JSON.parse(ls().getItem(PRE + key) || 'null'); return h && h.v === 1 ? h : null; } catch (e) { return null; } }
  function chars(u16, n) { // a string of n characters from u16
    if (dec) return dec.decode(u16.subarray(0, n));
    let s = ''; for (let i = 0; i < n; i += 8192) s += String.fromCharCode.apply(null, u16.subarray(i, Math.min(n, i + 8192))); return s;
  }
  function writeChunk() {
    const t = performance.now(), a = W.i * CB, b = Math.min(W.len, a + CB), n = encode(W.buf, a, b, U16);
    W.sum = fnv(W.sum, W.buf, a, b);
    try { ls().setItem(chunkKey(W.key, W.slot, W.i), chars(U16, n)); } catch (e) { stop(false, (e && e.name ? e.name + ': ' : '') + String(e && e.message || e)); return; }
    W.i++;
    const dt = performance.now() - t; W.total += dt; if (dt > W.longest) W.longest = dt;
  }
  function stop(good, why) {
    if (!good) err = why;
    W.busy = false; W.last = { ok: good, bytes: W.len, chunks: W.chunks, longest: W.longest, total: W.total, slot: W.slot };
    const r = W.res; W.res = null; if (r) r(good);
  }
  function done() { // the header last: from here on a load reads this slot
    try {
      ls().setItem(PRE + W.key, JSON.stringify({ v: 1, slot: W.slot, bytes: W.len, chunks: W.chunks, sum: W.sum, by: FBF.BUILD.id, at: Date.now() }));
      for (let i = W.chunks; ls().getItem(chunkKey(W.key, W.slot, i)) !== null; i++) ls().removeItem(chunkKey(W.key, W.slot, i)); // the chunks of an older, longer save in this slot
    } catch (e) { stop(false, (e && e.name ? e.name + ': ' : '') + String(e && e.message || e)); return; }
    stop(true, '');
  }
  function tick() { // one chunk a frame
    if (!W.busy) return;
    writeChunk();
    if (!W.busy) return;
    if (W.i < W.chunks) requestAnimationFrame(tick); else done();
  }
  function finish() { while (W.busy && W.i < W.chunks) writeChunk(); if (W.busy) done(); } // the rest of a save at once (the page hides)
  function put(key, src, now) { // src: an ArrayBuffer, copied at once; now: write every chunk before returning (the page hides)
    if (!ok) return Promise.resolve(false);
    if (W.busy) { if (!now) return Promise.resolve(false); finish(); }
    const bytes = new Uint8Array(src);
    if (W.buf.length < bytes.length) W.buf = new Uint8Array(bytes.length);
    W.buf.set(bytes); W.len = bytes.length; W.key = key;
    const h = header(key); W.slot = h && h.slot === 'a' ? 'b' : 'a';
    W.i = 0; W.chunks = Math.max(1, Math.ceil(W.len / CB)); W.sum = 2166136261; W.longest = 0; W.total = 0; W.busy = true;
    const p = new Promise(function (r) { W.res = r; });
    if (now) finish(); else requestAnimationFrame(tick);
    return p;
  }
  function get(key) { // the newest whole save, or undefined
    if (!ok) return Promise.resolve(undefined);
    try {
      const h = header(key); if (!h) return Promise.resolve(undefined);
      const out = new Uint8Array(h.bytes);
      for (let i = 0; i < h.chunks; i++) { const s = ls().getItem(chunkKey(key, h.slot, i)), a = i * CB, n = Math.min(CB, h.bytes - a); if (s === null || decode(s, out, a, n) !== n) return Promise.resolve(undefined); }
      return Promise.resolve(fnv(2166136261, out, 0, out.length) === h.sum ? out.buffer : undefined);
    } catch (e) { err = String(e && e.message || e); return Promise.resolve(undefined); }
  }
  function by(key) { const h = ok && header(key); return h && h.by || ''; } // build 256: the build that wrote the newest whole save. '': build 255 or one before it, or no save
  function when(key) { const h = ok && header(key); return h ? h.at || Date.now() : 0; } // when the newest whole save was written (ms), or 0 with none. A save from before build 383 has no time and counts as new
  return { open: open, put: put, by: by, when: when, get: get, ready: () => ok, error: () => err, last: () => W.last, busy: () => W.busy, encode: encode, decode: decode, CB: CB };
})();
