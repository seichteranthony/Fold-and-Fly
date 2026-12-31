// Dark mode, and the sun and moon sign that switches it. Tony, 2026-12-15: "This game will require a dark mode with inverted white/black for all graphical features. Put a sun moon icon up top center with a compass around it." 2026-12-24: "dark mode only. Night changes view distance and tge trees are darker while dark mode does the dark mode thing and doesn't mute pizazz."
// So black and white change places, each color keeps its hue and its full strength, and the hour of the day has nothing to do with it: only the player's tap switches it.
// - The painted world goes through the same swap on the GPU (render/draw.wgsl's turnedBy), and it reads dark here once a picture (render/render.js's stage)
// - The page's ink and paper are the PAINTS below, as CSS variables: rgb(var(--ink)), rgba(var(--paper), 0.9). So one switch turns every picture that stands on the page, and none is drawn again. A 2D canvas asks css for its colors (the map, the altitude's line, the pile of matches)
// - What is made of something keeps its look in both: gold, glass, matchwood, rubber, feathers. So do the shadows under things
// The choice stays on this device
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.tone = (function () {
  'use strict';
  const PAINTS = { ink: [29, 27, 24], paper: [247, 244, 236], sheet: [255, 254, 249], side: [216, 205, 180], pale: [189, 182, 166], cream: [238, 230, 210], base: [242, 230, 214], text: [31, 45, 39], bark: [59, 42, 26], grey: [107, 106, 99], dim: [85, 84, 77], red: [181, 50, 28], brown: [122, 59, 34] }; // by day. sheet: white paper, and side its edge in shade; pale: a fold in it; base: behind everything; text, bark, grey, dim: the panels' words; red: a warning; brown: a slider
  const KEY = 'fbf.dark', T = { dark: 0, worn: 1 /* build 374: 1 where the plane's feathers keep their own colors in dark mode (proc/opts.js's O.hues) */, crew: 1 /* build 375: and the critters theirs (O.furs) */, turn: turn, css: css, set: set, sign: sign, PAINTS: PAINTS };
  function turn(r, g, b) { // render/draw.wgsl's turnedBy, for a color from 0 to 255
    const m = 255 - Math.max(r, g, b) - Math.min(r, g, b), d = [r, g, b].map((c) => (c + m) / 255 * 0.93 + 0.045), l = (d[0] + d[1] + d[2]) / 3; return d.map((c) => Math.round(255 * Math.max(0, Math.min(1, 1.03 * l + 1.7 * (c - l))))); }
  function css(c, a) { return 'rgba(' + (T.dark ? turn(c[0], c[1], c[2]) : c).join(',') + ',' + (a === undefined ? 1 : a) + ')'; } // a paint for a canvas, as it is now
  function paint() { const r = document.documentElement, s = r.style; for (const k in PAINTS) s.setProperty('--' + k, (T.dark ? turn(...PAINTS[k]) : PAINTS[k]).join(', ')); s.colorScheme = T.dark ? 'dark' : 'light'; r.classList.toggle('dark', !!T.dark); }
  function set(on) { T.dark = on ? 1 : 0; paint(); mark(); if (FBF.page) FBF.page.turn(); if (FBF.shopview) FBF.shopview.paint(); try { localStorage.setItem(KEY, T.dark ? '1' : '0'); } catch (e) { /* for this page's life */ } }

  // ---- The sign: a round pane under a gold ring, half day and half night. A tap turns it over, and the half on top is the one that the game is in
  const SIZE = 44, R = 17.5; let el = null; T.box = SIZE; T.rim = R + 2.3; // px: its picture and the finger's room, its pane's radius, and its gold ring's outer one (box and rim). Where it stands and how large it is drawn is render/dials.js's (seat)
  function face() { // the sun over its half of light paper, and the moon and three stars, upside down until the pane turns, over the ink. Both halves keep their own colors
    const Q = FBF.quill, D = FBF.dials.pen, r1 = (v) => Math.round(v * 100) / 100, at = (r, a, y) => [r1(r * Math.sin(a * Math.PI / 180)), r1((y || 0) - r * Math.cos(a * Math.PI / 180))], fill = (d, c, a) => '<path d="' + d + '" fill="' + c + '"' + (a ? ' fill-opacity="' + a + '"' : '') + '/>';
    const wave = 'C-11 -3 -6 2.6 0 0C6 -2.6 11 3 ' + R + ' 0', Y = -8.4; let s = '<circle r="' + R + '" fill="#fbf7ea"/>' + fill('M' + -R + ' 0' + wave + 'A' + R + ' ' + R + ' 0 0 1 ' + -R + ' 0Z', '#1b1d2b');
    for (let i = 0; i < 12; i++) { const a = 30 * i; s += '<path d="' + Q.stroke([at(5.4, a, Y), at(i % 2 ? 7.6 : 8.9, a, Y)], 2.1, { seed: i, even: true, land: 0, lift: 3, dry: 0 }) + '" fill="url(#glA)" stroke="#8a5710" stroke-width="0.4" stroke-linejoin="round"/>'; } s += '<circle cy="' + Y + '" r="4.7" fill="url(#glB)" stroke="#8a5710" stroke-width="0.7"/>';
    const moon = 'M2.6 -5.2C-1.6 -5.6 -5.2 -2.7 -5.2 0.8C-5.2 4.4 -1.9 7 1.7 6.6C3.7 6.4 5.2 5.3 6 3.9C2.8 4.6 -0.4 2.9 -0.8 -0.2C-1.1 -2.4 0.6 -4.4 2.6 -5.2Z', dot = (x, y, r) => fill('M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z', '#fff3c0');
    s += '<g transform="rotate(180) translate(-0.6 -9.2)">' + fill(moon, '#f4eedd') + '<path d="M-3.9 -1.4C-4.3 1.6 -2.6 4.6 0.6 5.4" fill="none" stroke="#b9b6c6" stroke-width="0.9" stroke-linecap="round"/>' + dot(6.2, -1.6, 1.9) + dot(9.8, 3.2, 1.3) + dot(-8.4, 3.6, 1.3) + '</g>';
    return D.pic(-SIZE / 2, -SIZE / 2, SIZE, SIZE, s + '<path d="M' + -R + ' 0' + wave + '" fill="none" stroke="#8a5710" stroke-width="0.9"/>'); }
  function sign(ui) { if (el) return el; const Z = FBF.gilt, D = FBF.dials.pen; el = document.createElement('button'); el.id = 'sky'; el.innerHTML = '<div class="pane">' + face() + '</div>' + D.pic(-SIZE / 2, -SIZE / 2, SIZE, SIZE, '<circle cy="0.9" r="20.6" fill="none" stroke="#1d1b18" stroke-opacity="0.22" stroke-width="1.8"/><circle r="' + R + '" fill="url(#glG)" fill-opacity="0.55"/>' + Z.ring(R + 1.2, 2.2)); el.onclick = function () { set(!T.dark); this.blur(); }; ui.insertBefore(el, ui.querySelector('#opts')); mark(); return el; }
  function mark() { if (!el) return; el.classList.toggle('moon', !!T.dark); el.setAttribute('aria-pressed', String(!!T.dark)); el.setAttribute('aria-label', 'Dark mode'); }
  try { T.dark = localStorage.getItem(KEY) === '1' ? 1 : 0; } catch (e) { /* it starts light */ } if (typeof document !== 'undefined') paint();
  return T;
})();
