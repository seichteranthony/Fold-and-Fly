// The splash over the start of an opening. Tony, 2026-12-31, 00:21 UTC: "Take a static shot of the first geometry and animate it as a splash to cover the rest of processing then dismiss is and fade it into the scene and letters. Put a little load rotor on."
// - The shot is the opening's own first picture, taken once from the dart's page itself (tools/splash/) and kept in two layers in assets/splash/: the land and the wood, and the dart with what lies round it. The near layer moves more than the far one, as if the eye came a little nearer, and petals fall. A page as wide as it is high or wider gets the wide shot.
// - A start that goes on with a saved flight ('back') has one too (Tony, 2026-12-31, 01:57 UTC, to "Should I make a splash for saved flights too, and put it live?": "Make it and put it live"). Its picture is the last one of that flight: as the page hides, proc/main.js's leave draws once more, shoot takes it from the canvas, and it goes into the store as 'view' with a save of the same state. A flight saved later than its picture (the page ended with no time to hide), or a page of another shape, has the petals and the rotor alone.
// - All of its moves are the browser's own (transform and opacity), so they go on while the page works. The rotor is the pickup's four blades (render/marks.js).
// - It comes before the rest of the page is there: build.py puts this module, and the few that it needs, right under it (FIRST). So how a start begins is worked out here, once (how: proc/paper.js's wants).
// - The dart's page holds its play still under it until the painter has finished the first picture (dartlab/page.js), and so does the game with a saved flight (proc/main.js's under). Then open: the layers come to rest where the live picture has them, the splash fades, and the play begins with the fade, so the letters fly into it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.splash = (function () {
  'use strict';
  const F = FBF, DIR = 'assets/splash/', WIDE = { house: 0.93, pack: 0.93, lift: 0.75 }, REST = 700, FADE = 900, LEAD = 350, SIZE = 9e5, GOOD = 0.8, NEAR = 1.25; // WIDE: the page's width over its height from which the wide shot serves (the openings' eye keeps its width up to there: dartlab/house.js's camera). ms: the layers' way to rest, the fade, and how long the fade waits for them. SIZE, GOOD: the pixels of a flight's own picture at the most, and its JPEG's quality. NEAR: how many times the page's shape its shape may be [Claude's numbers]
  let el = null, layers = [], going = null;
  const shot = (how, asp) => DIR + how + (asp > WIDE[how] ? '_wide' : '_tall');
  function show(how) {
    const box = document.getElementById('splash'); if (!box || !how) { if (box) box.remove(); return; } el = box; const asp = innerWidth / Math.max(1, innerHeight), pics = how === 'back' ? [] : ['far', 'near']; let n = 0; layers = pics.map((k) => { const i = document.createElement('img'); i.className = k; i.alt = ''; i.onload = () => { if (++n === 2) box.classList.add('seen'); }; i.src = shot(how, asp) + '_' + k + '.webp'; return i; }); // (both layers come at once)
    box.append(...layers); sky(box); box.hidden = false; if (how === 'back') last(box, asp);
  }
  function sky(box) { // the petals and the rotor
    const air = document.createElement('div'), rotor = document.createElement('div'); air.className = 'air'; for (let i = 0; i < 7; i++) { const p = document.createElement('i'); const z = (11 + 3.1 * ((3 * i) % 7)).toFixed(0); p.style.cssText = 'left:' + (8 + 97 * ((i * 0.618) % 1)).toFixed(0) + 'vw;width:' + z + 'px;height:' + z + 'px;animation-duration:' + (7 + 1.3 * ((2 * i) % 5)).toFixed(1) + 's;animation-delay:' + (-1.9 * i).toFixed(1) + 's'; air.appendChild(p); }
    rotor.className = 'rotor'; rotor.innerHTML = '<svg viewBox="-24 -24 48 48" aria-hidden="true">' + F.marks.blades((n, a) => (n === 'ink' ? 'rgba(31,29,26,' : 'rgba(249,246,238,') + a + ')') + '</svg>'; box.append(air, rotor);
  }
  function wait() { // build 399: from the dart to the plane that it found: the same paper with its petals and the rotor, until the picture of the plane on the road is whole (proc/main.js's under). Where the dart could not come, the splash still stands and serves
    if (el && !going) return; const box = document.createElement('div'); box.id = 'splash'; box.setAttribute('role', 'status'); box.setAttribute('aria-label', 'Loading'); layers = []; going = null; el = box; sky(box); document.body.appendChild(box); box.classList.add('seen'); if (box.animate) box.animate([{ opacity: 0 }, { opacity: 1 }], 300);
  }
  function say(text) { // build 400: a line under the rotor, for a wait that is longer than a start's (proc/main.js's build)
    if (!el || going) return; const w = document.createElement('div'); w.className = 'word'; w.textContent = text; el.append(w);
  }
  function last(box, asp) { // the last picture of the saved flight, when there is one that belongs to it
    const bare = () => { box.classList.add('seen'); }; if (!(F.store.when('view') >= F.store.when('flight'))) { bare(); return; } F.store.get('view').then((b) => { if (!b || going) { bare(); return; } const i = document.createElement('img'), url = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); i.className = 'far'; i.alt = ''; i.onerror = bare; i.onload = () => { URL.revokeObjectURL(url); const q = i.naturalWidth / Math.max(1, i.naturalHeight) / asp; if (!going && q < NEAR && q > 1 / NEAR) { layers.push(i); box.prepend(i); void box.offsetWidth; } bare(); }; i.src = url; }, bare); // (offsetWidth: the page takes the picture in before it begins to show)
  }
  function shoot(cv) { // what stands on the canvas cv, as a JPEG's bytes. It has to come in the same task as the drawing, since a canvas of the GPU is empty after that. null: there is no picture
    try { const s = Math.min(1, Math.sqrt(SIZE / (cv.width * cv.height))), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(s * cv.width); c.height = Math.round(s * cv.height); x.drawImage(cv, 0, 0, c.width, c.height); const d = x.getImageData(0, c.height >> 1, c.width, 1).data; if (d.every((v, i) => v === d[i & 3])) return null; const t = atob(c.toDataURL('image/jpeg', GOOD).split(',')[1]), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer; } catch (e) { return null; }
  }
  function open() { // the splash goes. It resolves as the live picture begins to show through it, or at once with no splash
    if (going || !el) return going || Promise.resolve(); const box = el; for (const i of layers) { i.style.transform = getComputedStyle(i).transform; i.style.animation = 'none'; } void box.offsetWidth; box.classList.add('gone'); for (const i of layers) { i.style.transition = 'transform ' + REST + 'ms cubic-bezier(0.3, 0, 0.2, 1)'; i.style.transform = 'none'; }
    going = new Promise((res) => setTimeout(() => { box.style.transition = 'opacity ' + FADE + 'ms ease-in-out'; box.style.opacity = '0'; setTimeout(() => { box.remove(); if (el === box) el = null; }, FADE + 100); res(); }, LEAD)); return going;
  }
  let how = ''; if (typeof document !== 'undefined' && document.getElementById('splash')) { const qs = new URLSearchParams(location.search); if (qs.get('feathers') === null) F.store.open(); how = F.paper.wants(qs, Date.now()); show(how); } // (a page with ?feathers keeps nothing: proc/main.js)
  return { how: () => how, on: () => !!el && !going, open: open, wait: wait, say: say, shot: shot, show: show, shoot: shoot };
})();
