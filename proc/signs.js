// The crew's status icons: one for each effect that a member of the crew has on the flight now (render/faces.js draws them). Tony, 2026-12-29, 08:05: "put a warning icon somewhere. We will need icon status for all crew effects."
// - They stand in a column at the right, between the paper with its matches and the throttles, from 190 px over the screen's lower end up. Five of them reach to the mark on the paper. On a narrower phone, where five throttles reach that far, they begin over those. An icon is there only while its effect is, so a calm flight shows few
// - An icon is the critter's head with a mark. Its ring says how much is left: gold for what helps the plane, blue for a number that comes back, red for a warning. A warning beats three times as it comes, and its words stand beside it for a moment. Each other effect says its words once a visit
// A new effect needs one call, from any module:
//   FBF.signs.add({ id, who, mark, tone, words, see(G, o) })
//     who: a head of render/faces.js, or a function of G that gives one. mark: one of its marks. tone: 'good', 'count' or 'warn'. words: what it says, short
//     see: is the effect there now. G is the page's state (proc/main.js). It may write how full the ring is into o.v (0 to 1), and a number into o.n
// It costs little: the effects are asked 8 times a second, and the page changes only when an icon comes, goes or moves its ring by a hundredth.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.signs = (function () {
  'use strict';
  const SG = { beat: 0.125, stay: 0.7, say: 2.6 }; // s between two looks; how long an effect must be gone before its icon goes, so none flickers; how long its words stand. Claude's numbers
  const L = [], S = { t: -1e9, on: false }; let box = null;
  function add(q) { L.push(Object.assign({ tone: 'good', mark: '', words: '' }, q, { e: null, up: false, seen: -1e9, told: false, till: 0, face: '', v: -1, n: '' })); return q.id; }
  const CSS = '#signs{position:absolute;right:calc(36px + env(safe-area-inset-right,0px));bottom:calc(190px + env(safe-area-inset-bottom,0px));width:38px;display:flex;flex-direction:column-reverse;gap:4px;pointer-events:none;opacity:0.94}@media (max-width:411px){#signs{bottom:calc(236px + env(safe-area-inset-bottom,0px))}}@media (max-height:600px){#signs{bottom:calc(58px + env(safe-area-inset-bottom,0px))}}#signs .sg{position:relative;width:38px;height:38px;animation:sgin 0.22s ease-out}#signs .sg[hidden]{display:none}#signs svg{display:block;overflow:visible}#signs .warn .i{animation:sgbeat 0.5s ease-in-out 3}#signs .i{transform-origin:19px 19px}@keyframes sgin{from{transform:scale(0.3);opacity:0}}@keyframes sgbeat{50%{transform:scale(1.18)}}#signs .w{position:absolute;right:43px;top:11px;opacity:0;transition:opacity 0.4s}#signs .w.on{opacity:1;transition:none}';
  function words(t) { const Q = FBF.quill, k = 1.2, w = Q.width(t) * k; let s = '', u = 0; for (const ch of t) { if (ch !== ' ') s += '<path d="' + Q.glyph(ch, 1.9) + '" transform="translate(' + u.toFixed(1) + ' 0) scale(' + k + ')"/>'; u += Q.width(ch) * k; } return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w.toFixed(1) + '" height="16" aria-hidden="true"><g fill="rgb(var(--ink))" stroke="rgb(var(--paper))" stroke-width="3.6" stroke-linejoin="round" paint-order="stroke">' + s + '</g></svg>'; } // in the page's own hand, with paper round it
  function number(t) { const Q = FBF.quill, k = 1.15, w = Q.width(t) * k; let s = '', u = 12 - 0.5 * w; for (const ch of t) { s += '<path d="' + Q.glyph(ch, 2.1) + '" transform="translate(' + u.toFixed(1) + ' 7) scale(' + k + ')"/>'; u += Q.width(ch) * k; } return '<g fill="rgb(var(--ink))" stroke="rgb(var(--paper))" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke">' + s + '</g>'; } // at the icon's lower right
  const picture = (q, who) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-21 -21 42 42" width="38" height="38" aria-hidden="true">' + FBF.faces.badge(who, q.mark, q.tone, q.id === 'tired') + '</svg>';
  function attach(ui) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); box = document.createElement('div'); box.id = 'signs'; box.setAttribute('role', 'status'); ui.insertBefore(box, ui.querySelector('#opts')); }
  function open(q, who, now) { if (!q.e) { q.e = document.createElement('div'); q.e.innerHTML = '<div class="i"></div><div class="w"></div>'; q.i = q.e.firstChild; q.w = q.e.lastChild; q.w.innerHTML = words(q.words); box.appendChild(q.e); let at = null; for (const z of L) if (z.e) { if (at) at.after(z.e); else box.prepend(z.e); at = z.e; } } // (the column keeps the order of the effects)
    if (q.face !== who) { q.face = who; q.i.innerHTML = picture(q, who); q.ring = q.i.querySelector('.v'); q.num = q.i.querySelector('.n'); q.v = -1; q.n = ''; }
    if (!q.up) { q.up = true; q.e.className = 'sg ' + q.tone; q.e.hidden = false; q.e.setAttribute('aria-label', q.words); if (q.tone === 'warn' || !q.told) { q.told = true; q.till = now + SG.say; q.w.classList.add('on'); } } }
  function shut(q) { q.up = false; q.till = 0; q.w.classList.remove('on'); q.e.hidden = true; }
  const O = { v: 1, n: '' };
  function tick(now, on, G) { // once a drawn frame. now: the page's time (s). on: does a flight show
    if (!box || now - S.t < SG.beat && on === S.on) return; S.t = now; S.on = on;
    for (const q of L) { O.v = 1; O.n = ''; if (on && q.see(G, O)) { q.seen = now; open(q, typeof q.who === 'function' ? q.who(G) : q.who, now); const v = Math.round(100 * Math.max(0, Math.min(1, O.v))) / 100, n = String(O.n); if (v !== q.v) { q.v = v; q.ring.setAttribute('stroke-dashoffset', (FBF.faces.ROUND * (1 - v)).toFixed(1)); } if (n !== q.n) { q.n = n; q.num.innerHTML = n ? number(n) : ''; } } else if (q.up && (!on || now - q.seen > SG.stay)) shut(q);
      if (q.till && now > q.till) { q.till = 0; q.w.classList.remove('on'); } } }

  // ---- The effects of today's crew, from the lowest place up. Harold and Remy change nothing in the flight yet, so they have none. A gun's effects come with the guns
  const crew = (G) => (G.Crew && G.Crew.on ? G.Crew.board : null), sat = (B, id) => { const M = B.list[FBF.board.ORDER.indexOf(id)]; return M.on && M.j >= 0; };
  add({ id: 'dry', who: 'chris', mark: 'warn', tone: 'warn', words: 'The bands are empty', see: (G) => !!crew(G) && !FBF.keeper.resting(G.K, G.Wn) && FBF.says.engines().empty });
  add({ id: 'wind', who: 'chris', mark: 'band', words: 'Chris winds a band', see: (G, o) => { if (!crew(G)) return false; const e = FBF.says.engines(); o.v = e.least; return e.wound >= 0; } }); // the ring: how full that band is
  add({ id: 'webs', who: 'charlotte', mark: 'web', words: 'Her webs hold a part', see: (G, o) => { const W = crew(G) && G.Sp ? G.Sp.wb : null; if (!W || !W.on) return false; o.v = W.kind === 0 ? 1 - (G.Sp.k - W.last) / FBF.webs.PULL : 1; return true; } }); // the ring: how long she still pulls before she lets it go
  add({ id: 'shield', who: (G) => FBF.jump.lemming(G.Crew.board).id, mark: 'shield', words: 'A shield is ready', see: (G) => { const B = crew(G), M = B && FBF.jump.lemming(B); return !!M && M.j >= 0 && !M.hop && !B.jump.job; } });
  add({ id: 'tired', who: 'sister', mark: 'warn', tone: 'warn', words: 'Sister is tired', see: (G, o) => { const B = crew(G); if (!B || !sat(B, 'sister') || !B.nun.tired) return false; o.v = B.nun.f; return true; } }); // the ring empties as she rests
  add({ id: 'hold', who: 'ants', mark: 'hold', words: 'The Ants hold a part', see: (G) => !!crew(G) && FBF.ants.holds(crew(G)) });
  add({ id: 'few', who: 'ants', tone: 'count', words: 'The Ants come back', see: (G, o) => { const B = crew(G); if (!B || !sat(B, 'ants') || FBF.ants.holds(B) || B.hive.n >= FBF.ants.AN.most) return false; o.n = Math.floor(B.hive.n); o.v = B.hive.n / FBF.ants.AN.most; return true; } });
  return { SG: SG, L: L, add: add, attach: attach, tick: tick, words: words, picture: picture, number: number };
})();
