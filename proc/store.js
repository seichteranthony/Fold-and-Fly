// The save's storage: localStorage, the one store that opens on Tony's phone page (a content: page in Chrome, where IndexedDB fails
// to open its backing store). Build 94's save used it there too. A save is binary: 15 bits go in each character, so every character
// is a plain one (0x20 to 0x801F). It writes in chunks of 64 KB, one chunk a frame (spec 14.4), into the slot that the newest save
// does not use. The header goes last and names the slot, its size and a checksum, so a save cut short leaves the one before it whole.
// Build 404 (Tony, 2026-12-31, 14:27 UTC: "I've not resumed a flight since the dart went in. I should be."): a browser gives all pages of one
// site some 5.2 million characters together, a flight took 1.6 million of them, and each test page keeps a flight of its own. Once three pages
// had flown, this game's save found no room, nothing said so, and each start was a first start again, with the dart. Now:
// - Each chunk is packed (pack), so a flight takes about a sixth. A save of an older build still opens.
// - A save that finds no room takes it from the other pages of the site: the page whose flight is the oldest gives up its flight (room). The game's own flight never makes room for a test page.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.store = (function () {
  'use strict';
  const PRE = 'fbf2.', CB = 61440, CC = 32768; // bytes and characters in a whole chunk: 4096 groups of 15 bytes, 8 characters each
  const MOST = CB + (CB >> 8) + 32, SAVES = ['flight', 'place', 'crew', 'eye', 'view']; // MOST: the bytes of a packed chunk at the most. SAVES: the keys that this store writes in chunks
  const GAME = "fbf2."; // (in these quotes: a test page's build gives PRE a name of its own, and GAME stays the game's)
  const PK = new Uint8Array(MOST), TAB = new Uint16Array(4096), U16 = new Uint16Array(CC + 512), dec = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-16le', { ignoreBOM: true }) : null;
  const W = { buf: new Uint8Array(0), len: 0, key: '', slot: 'a', i: 0, chunks: 0, sum: 0, busy: false, res: null, longest: 0, total: 0, last: null };
  let ok = false, err = '';
  function ls() { return globalThis.localStorage; }
  function open() { // whether localStorage takes a write here
    try { const s = ls(); write(PRE + 'probe', '1'); s.removeItem(PRE + 'probe'); ok = true; } catch (e) { ok = false; err = (e && e.name ? e.name + ': ' : '') + String(e && e.message || e); }
    return Promise.resolve(ok);
  }
  function encode(src, a, b, out) { // bytes a .. b - 1 into 15-bit characters; returns the count
    let acc = 0, nb = 0, o = 0;
    for (let i = a; i < b; i++) { acc = (acc << 8) | src[i]; nb += 8; if (nb >= 15) { nb -= 15; out[o++] = ((acc >>> nb) & 0x7fff) + 0x20; acc &= (1 << nb) - 1; } }
    if (nb > 0) out[o++] = ((acc << (15 - nb)) & 0x7fff) + 0x20;
    return o;
  }
  function pack(s, a, b, out) { // the bytes a .. b - 1 of s in LZ4's block format: runs of bytes as they are, and between them a length and how far back the same bytes stand. It returns the count. Of a flight's bytes 59% are zeros
    TAB.fill(0); let i = a, lit = a, o = 0, miss = 0; const run = (n) => { for (n -= 15; n >= 255; n -= 255) out[o++] = 255; out[o++] = n; };
    while (i < b - 12) {
      const w = s[i] | s[i + 1] << 8 | s[i + 2] << 16 | s[i + 3] << 24, h = Math.imul(w, -1640531535) >>> 20, r = a + TAB[h] - 1; TAB[h] = i - a + 1;
      if (r < a || (s[r] | s[r + 1] << 8 | s[r + 2] << 16 | s[r + 3] << 24) !== w) { i += 4 - ((i - a) & 3) + 4 * (miss++ >> 6); continue; } miss = 0; // (it looks at the starts of words, since a flight is numbers of 4 bytes. Where nothing repeats, as in a picture, it looks at fewer places)
      let m = i + 4, q = r + 4; while (m < b - 5 && s[m] === s[q]) { m++; q++; } const l = i - lit, n = m - i - 4, t = o++; out[t] = Math.min(l, 15) << 4 | Math.min(n, 15); if (l >= 15) run(l); while (lit < i) out[o++] = s[lit++]; out[o++] = (i - r) & 255; out[o++] = (i - r) >> 8; if (n >= 15) run(n); i = lit = m;
    }
    const l = b - lit; out[o++] = Math.min(l, 15) << 4; if (l >= 15) run(l); while (lit < b) out[o++] = s[lit++]; return o;
  }
  function unpack(s, n, dst, a, len) { // the n bytes of a packed chunk back into len bytes at dst[a]. It returns how many came, and never writes past them
    let i = 0, o = a; const end = a + len, more = (l) => { let x; do { x = s[i++]; l += x; } while (x === 255); return l; };
    while (i < n && o < end) { const t = s[i++], l = t >> 4 === 15 ? more(15) : t >> 4; if (o + l > end || i + l > n) return -1; for (let k = 0; k < l; k++) dst[o++] = s[i++]; if (o === end) break; const r = o - (s[i] | s[i + 1] << 8); i += 2; const m = 4 + ((t & 15) === 15 ? more(15) : t & 15); if (!(r >= a && r < o) || o + m > end) return -1; for (let k = 0; k < m; k++) dst[o++] = dst[r + k]; } return o - a;
  }
  function decode(s, dst, a, len) { // a chunk's characters back into len bytes at dst[a]
    let acc = 0, nb = 0, o = a;
    const end = a + len;
    for (let i = 0; i < s.length && o < end; i++) { acc = (acc << 15) | (s.charCodeAt(i) - 0x20); nb += 15; while (nb >= 8 && o < end) { nb -= 8; dst[o++] = (acc >>> nb) & 0xff; } acc &= (1 << nb) - 1; }
    return o - a;
  }
  function fnv(h, src, a, b) { for (let i = a; i < b; i++) h = Math.imul(h ^ src[i], 16777619) >>> 0; return h; } // FNV-1a, 32 bits
  const chunkKey = (key, slot, i) => PRE + key + '.' + slot + i;
  function header(key) { try { const h = JSON.parse(ls().getItem(PRE + key) || 'null'); return h && (h.v === 1 || h.v === 2) ? h : null; } catch (e) { return null; } }
  function chars(u16, n) { // a string of n characters from u16
    if (dec) return dec.decode(u16.subarray(0, n));
    let s = ''; for (let i = 0; i < n; i += 8192) s += String.fromCharCode.apply(null, u16.subarray(i, Math.min(n, i + 8192))); return s;
  }
  function others() { // the other pages of this site that keep saves here, each by the first part of its keys: when its flight was saved (0: it never came to an end), and all keys of its saves. A key counts only with chunks of this store beside it, so nothing else on the site is taken for a save
    const L = {}, S = ls(), re = new RegExp('^(.+\\.)((?:' + SAVES.join('|') + '))\\.[ab]\\d+$'); for (let i = 0; i < S.length; i++) { const k = S.key(i), m = re.exec(k); if (!m || m[1] === PRE || m[1] === GAME) continue; const p = L[m[1]] || (L[m[1]] = { at: 0, keys: [], heads: new Set() }); p.keys.push(k); p.heads.add(m[1] + m[2]); }
    for (const n in L) for (const k of L[n].heads) { const t = S.getItem(k); if (t === null) continue; L[n].keys.push(k); if (k === n + 'flight') try { L[n].at = JSON.parse(t).at || 0; } catch (e) { /* it counts as old */ } } return L;
  }
  function room() { // the page whose flight is the oldest gives up its saves. false: there is no other page's any more
    const L = others(), w = Object.keys(L).sort((a, b) => L[a].at - L[b].at)[0]; if (!w) return false; for (const k of L[w].keys) ls().removeItem(k); return true;
  }
  function write(k, v) { for (;;) try { ls().setItem(k, v); return; } catch (e) { if (!room()) throw e; } }
  function writeChunk() {
    const t = performance.now(), a = W.i * CB, b = Math.min(W.len, a + CB), n = encode(PK, 0, pack(W.buf, a, b, PK), U16);
    W.sum = fnv(W.sum, W.buf, a, b);
    try { write(chunkKey(W.key, W.slot, W.i), chars(U16, n)); } catch (e) { stop(false, (e && e.name ? e.name + ': ' : '') + String(e && e.message || e)); return; }
    W.i++;
    const dt = performance.now() - t; W.total += dt; if (dt > W.longest) W.longest = dt;
  }
  function stop(good, why) {
    err = good ? '' : why;
    W.busy = false; W.last = { ok: good, bytes: W.len, chunks: W.chunks, longest: W.longest, total: W.total, slot: W.slot };
    const r = W.res; W.res = null; if (r) r(good);
  }
  function done() { // the header last: from here on a load reads this slot
    try {
      write(PRE + W.key, JSON.stringify({ v: 2, slot: W.slot, bytes: W.len, chunks: W.chunks, sum: W.sum, by: FBF.BUILD.id, at: Date.now() }));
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
      for (let i = 0; i < h.chunks; i++) { const s = ls().getItem(chunkKey(key, h.slot, i)), a = i * CB, n = Math.min(CB, h.bytes - a); if (s === null || (h.v === 1 ? decode(s, out, a, n) : unpack(PK, decode(s, PK, 0, Math.min(MOST, s.length * 15 >> 3)), out, a, n)) !== n) return Promise.resolve(undefined); } // (v 1: a save up to build 403, not packed)
      return Promise.resolve(fnv(2166136261, out, 0, out.length) === h.sum ? out.buffer : undefined);
    } catch (e) { err = String(e && e.message || e); return Promise.resolve(undefined); }
  }
  function by(key) { const h = ok && header(key); return h && h.by || ''; } // build 256: the build that wrote the newest whole save. '': build 255 or one before it, or no save
  function when(key) { const h = ok && header(key); return h ? h.at || Date.now() : 0; } // when the newest whole save was written (ms), or 0 with none. A save from before build 383 has no time and counts as new
  function clear(names) { // build 404: the reset. The saves go, and with them the texts that the game keeps under names
    if (W.busy) stop(false, 'the reset'); const S = ls(), L = []; try { for (let i = 0; i < S.length; i++) L.push(S.key(i)); for (const k of L) if (k.startsWith(PRE) && SAVES.concat(names).includes(k.slice(PRE.length).replace(/\.[ab]\d+$/, ''))) S.removeItem(k); } catch (e) { /* no storage: there is nothing to go */ }
  }
  function tells() { // the save in one line, for the reports
    if (!ok) return 'the save: no storage here (' + err + ')'; const at = when('flight'), n = (f) => { let c = 0; const S = ls(); for (let i = 0; i < S.length; i++) { const k = S.key(i); if (f(k)) c += k.length + S.getItem(k).length; } return (c / 1e6).toFixed(2); }, L = Object.keys(others());
    return 'the save: ' + (at ? 'the flight was kept ' + ((Date.now() - at) / 1000).toFixed(0) + ' s ago' : 'no flight is kept') + (err ? ' (the last fault: ' + err + ')' : '') + ' | the site\'s storage holds ' + n(() => true) + ' million characters, this game ' + n((k) => k.startsWith(PRE) && !L.some((p) => k.startsWith(p))) + (L.length ? ', other pages with a flight: ' + L.length : '');
  }
  return { open: open, clear: clear, tells: tells, pack: pack, unpack: unpack, put: put, by: by, when: when, get: get, ready: () => ok, error: () => err, last: () => W.last, busy: () => W.busy, encode: encode, decode: decode, CB: CB };
})();
