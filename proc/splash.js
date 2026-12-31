// The splash over the start of an opening. Tony, 2026-12-31, 00:21 UTC: "Take a static shot of the first geometry and animate it as a splash to cover the rest of processing then dismiss is and fade it into the scene and letters. Put a little load rotor on."
// - The shot is the opening's own first picture, taken once from the dart's page itself (tools/splash/) and kept in two layers in assets/splash/: the land and the wood, and the dart with what lies round it. The near layer moves more than the far one, as if the eye came a little nearer, and petals fall. A page as wide as it is high or wider gets the wide shot.
// - All of its moves are the browser's own (transform and opacity), so they go on while the page works. The rotor is the pickup's four blades (render/marks.js).
// - It comes before the rest of the page is there: build.py puts this module, and the few that it needs, right under it (FIRST). So how a start begins is worked out here, once (how: proc/paper.js's wants).
// - The dart's page holds its play still under it until the painter has finished the first picture (dartlab/page.js). Then open: the layers come to rest where the live picture has them, the splash fades, and the play begins with the fade, so the letters fly into it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.splash = (function () {
  'use strict';
  const F = FBF, DIR = 'assets/splash/', WIDE = { house: 0.93, pack: 0.93, lift: 0.75 }, REST = 700, FADE = 900, LEAD = 350; // WIDE: the page's width over its height from which the wide shot serves (the openings' eye keeps its width up to there: dartlab/house.js's camera). ms: the layers' way to rest, the fade, and how long the fade waits for them [Claude's numbers]
  let el = null, layers = [], going = null;
  const shot = (how, asp) => DIR + how + (asp > WIDE[how] ? '_wide' : '_tall');
  function show(how) {
    const box = document.getElementById('splash'); if (!box || !how) { if (box) box.remove(); return; } el = box; let n = 0; layers = ['far', 'near'].map((k) => { const i = document.createElement('img'); i.className = k; i.alt = ''; i.onload = () => { if (++n === 2) box.classList.add('seen'); }; i.src = shot(how, innerWidth / Math.max(1, innerHeight)) + '_' + k + '.webp'; return i; }); // (both layers come at once)
    const air = document.createElement('div'), rotor = document.createElement('div'); air.className = 'air'; for (let i = 0; i < 7; i++) { const p = document.createElement('i'); const z = (11 + 3.1 * ((3 * i) % 7)).toFixed(0); p.style.cssText = 'left:' + (8 + 97 * ((i * 0.618) % 1)).toFixed(0) + 'vw;width:' + z + 'px;height:' + z + 'px;animation-duration:' + (7 + 1.3 * ((2 * i) % 5)).toFixed(1) + 's;animation-delay:' + (-1.9 * i).toFixed(1) + 's'; air.appendChild(p); }
    rotor.className = 'rotor'; rotor.innerHTML = '<svg viewBox="-24 -24 48 48" aria-hidden="true">' + F.marks.blades((n, a) => (n === 'ink' ? 'rgba(31,29,26,' : 'rgba(249,246,238,') + a + ')') + '</svg>'; el.append(layers[0], layers[1], air, rotor); el.hidden = false;
  }
  function open() { // the splash goes. It resolves as the live picture begins to show through it, or at once with no splash
    if (going || !el) return going || Promise.resolve(); const box = el; for (const i of layers) { i.style.transform = getComputedStyle(i).transform; i.style.animation = 'none'; } void box.offsetWidth; box.classList.add('gone'); for (const i of layers) { i.style.transition = 'transform ' + REST + 'ms cubic-bezier(0.3, 0, 0.2, 1)'; i.style.transform = 'none'; }
    going = new Promise((res) => setTimeout(() => { box.style.transition = 'opacity ' + FADE + 'ms ease-in-out'; box.style.opacity = '0'; setTimeout(() => { box.remove(); el = null; }, FADE + 100); res(); }, LEAD)); return going;
  }
  let how = ''; if (typeof document !== 'undefined' && document.getElementById('splash')) { const qs = new URLSearchParams(location.search); if (qs.get('feathers') === null) F.store.open(); how = F.paper.wants(qs, Date.now()); show(how); } // (a page with ?feathers keeps nothing: proc/main.js)
  return { how: () => how, on: () => !!el && !going, open: open, shot: shot, show: show };
})();
