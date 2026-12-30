// Charlotte's words in the openings: the game's own speech bubble (render/bubble.js: one brush line that starts and ends at the mouth, and the letters of the page's own brush), here over her, with its tail down to her.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.speech = (function () {
  'use strict';
  const K = 1.5, W = 2, LINE = 25, PAD = [20, 16], MOST = 250, RUN = 0.3, r1 = (v) => Math.round(v * 10) / 10; // the letters' scale and brush, px from line to line, px round the words, the widest line (px), s in which the line runs in
  const CSS = '#speech{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .18s}#speech.on{opacity:1;transition:none}#speech svg{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible}#speech .run{stroke-dasharray:1 1;animation:sprun ' + RUN + 's cubic-bezier(.3,0,.4,1) backwards}@keyframes sprun{from{stroke-dashoffset:1}}#speech .in{animation:spin .12s ease-out backwards}@keyframes spin{from{opacity:0}}';
  let box = null, told = '', from = [0, 0], room = null;
  function wrap(t, most) { const Q = FBF.quill, V = t.split(' '), fit = (m) => { const L = []; let l = ''; for (const w of V) { const n = l ? l + ' ' + w : w; if (l && Q.width(n) > m) { L.push(l); l = w; } else l = n; } L.push(l); return L; }, n = fit(most).length; let a = most * 0.3, b = most; for (let i = 0; i < 9; i++) { const m = 0.5 * (a + b); if (fit(m).length > n) a = m; else b = m; } return fit(b); } // as few lines as the width takes, and those as even as they can be
  function draw(t, m, w0, s) { // the bubble's line and its words. m: her mouth on the screen (px), w0: the screen's width, s: how long the line stands
    const Q = FBF.quill, L = wrap(t, Math.min(MOST, w0 - 80) / K), w = Math.max(...L.map(Q.width)) * K + 2 * PAD[0], h = L.length * LINE + 24, x = Math.max(14, Math.min(w0 - 14 - w, m[0] - 0.5 * w)), y = Math.max(16, m[1] - 58 - h), root = Math.max(x + 30, Math.min(x + w - 30, m[0] + 14)); room = [x, y, w, h];
    const P = FBF.bubble.outline(x, -(y + h), w, h, [m[0], -m[1]], root, 3 + t.length % 7, 0.3 * Math.min(60, m[1] - y - h)).map((p) => [p[0], -p[1]]), d = P.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L'), n = t.length; let done = 0;
    let o = '<defs><mask id="spM" maskUnits="userSpaceOnUse" x="-20" y="-20" width="' + (w0 + 40) + '" height="' + r1(m[1] + 40) + '"><path class="run" pathLength="1" d="M' + d + '" fill="none" stroke="#fff" stroke-width="15" stroke-linejoin="round"/></mask></defs><path class="in" style="animation-duration:' + RUN + 's" d="M' + d + 'Z" fill="var(--paper)" fill-opacity=".94"/><g mask="url(#spM)"><path d="' + Q.stroke(P, 4.8, { seed: 7 + t.length % 5, thin: 0.3, land: 46, lift: 60, dry: 0.07, streak: 4, rough: 0.12 }) + '" fill="var(--ink)" fill-opacity=".92"/></g>';
    L.forEach((q, i) => { let u = x + 0.5 * (w - Q.width(q) * K); for (const v of q.split(' ')) { let g = '', c = u; for (const ch of v) { g += '<path d="' + Q.glyph(ch, W) + '" transform="translate(' + r1(c) + ' ' + r1(y + PAD[1] + i * LINE) + ') scale(' + K + ')"/>'; c += Q.width(ch) * K; } o += '<g class="in" fill="var(--ink)" fill-opacity=".92" style="animation-delay:' + (0.7 * RUN + 0.45 * s * done / n).toFixed(2) + 's">' + g + '</g>'; u += Q.width(v + ' ') * K; done += v.length + 1; } });
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + o + '</svg>';
  }
  function tell(t, m, w0, s) { // once for each picture: the words that stand now ('' for none), and her mouth on the screen (px)
    if (!box) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); box = document.createElement('div'); box.id = 'speech'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    if (t !== told) { if (t && !m) return; told = t; if (t) { from = m; box.style.transform = ''; box.innerHTML = draw(t, m, w0, s); box.setAttribute('aria-label', t); box.classList.add('on'); } else box.classList.remove('on'); return; }
    if (t && m) { const dx = Math.max(8 - room[0], Math.min(w0 - 8 - room[0] - room[2], m[0] - from[0])), dy = Math.max(10 - room[1], m[1] - from[1]); box.style.transform = 'translate(' + r1(dx) + 'px,' + r1(dy) + 'px)'; } // it goes along with her
  }
  return { tell: tell, wrap: wrap, draw: draw };
})();
