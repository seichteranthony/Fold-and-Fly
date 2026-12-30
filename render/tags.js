// The health of the birds that the crew fights, where the eye is in a fight. Tony, 2026-12-30: "I need health bars of targeted birds over the shooter and on the attack view in the small viewport, across the bottom by the mob name."
// - Over each fighter who has a bird as his target stands that bird's bar, with its head on it: the same bar as on the altimeter (render/lives.js), so its red, its pale part and its notches say the same. Two fighters who stand close have theirs one over the other. A swarm of starlings has one bar for all of it
// - In the small viewport the bird that it follows has its name, its level and its bar across the bottom. While somebody talks there, the face has the place
// - At night with no lantern that burns, no bar shows. Tony, 2026-12-29: "no enemy health indicators at night without the lantern."
// The places go to the page in each drawn frame, and what a bar shows 8 times a second.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.tags = (function () {
  'use strict';
  const HEAD = 0.045, LIFT = 10, WIDE = 58, TALL = 14, KEEP = 700, BEAT = 125, EDGE = 6; // m from his hands to over his ears; px from there to the bar's middle; a tag's width and the step from one to the next (px); ms that a bar stays once his target is gone; ms between two looks at the birds; px that stay free at the screen's sides [Claude's numbers]
  const CSS = '.tag{position:absolute;left:0;top:0;opacity:0;transition:opacity 0.2s;pointer-events:none;will-change:transform}.tag.on,#mob.on{opacity:1}#mob{position:absolute;left:0;right:0;bottom:0;height:34px;opacity:0;transition:opacity 0.2s;pointer-events:none}#mob b{position:absolute;left:7px;bottom:14px;font:400 15px/17px \'Fold Brush\',system-ui,sans-serif;color:rgb(var(--ink));text-shadow:var(--halo);white-space:nowrap}#mob div{position:absolute;left:7px;bottom:8px}#ui.shop #mob{visibility:hidden}';
  const S = { ui: null, pip: null, L: [], t: -1e9, mob: null }, ROWS = [];
  function attach(ui, pip) { S.ui = ui; S.pip = pip; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); ROWS.length = 0; S.mob = null; }
  const flip = (r, on) => { if (r.on !== on) { r.on = on; r.e.classList.toggle('on', on); } };
  function row(i, kind) { // the bar over the fighter i
    let r = ROWS[i]; if (!r) { r = ROWS[i] = { e: document.createElement('div'), kind: '', id: 0, seen: -1e9, on: false, h: -1, p: -1, x: 0, y: 0 }; r.e.className = 'tag'; S.ui.insertBefore(r.e, S.ui.firstChild); }
    if (r.kind !== kind) { r.kind = kind; r.e.innerHTML = '<div>' + FBF.lives.picture(kind) + '</div>'; r.eh = r.e.querySelector('.h'); r.ep = r.e.querySelector('.p'); } return r; }
  const aimed = (N) => { const b = N.seat && N.tgt && N.tgt.bird; return b ? parseInt(b.id, 10) : 0; }; // the bird that he aims at (a knot of a swarm: the swarm), or 0
  function mob(b, chase) { // the small viewport's: b: the life of the bird that it follows, or none
    let r = S.mob; if (!b) { if (r) flip(r, false); return; } if (!r) { r = S.mob = { e: document.createElement('div'), on: false, id: 0, h: -1, p: -1, text: '' }; r.e.id = 'mob'; const w = S.pip.clientWidth - 14; r.e.innerHTML = '<b></b><div>' + FBF.dials.pen.pic(0, 0, 1, 1, FBF.lives.bar(0, 0, w, 5)) + '</div>'; S.pip.appendChild(r.e); r.eh = r.e.querySelector('.h'); r.ep = r.e.querySelector('.p'); r.b = r.e.querySelector('b'); }
    if (r.id !== b.id) { r.id = b.id; r.h = r.p = -1; } const text = FBF.birds.called(chase); if (r.text !== text) { r.text = text; r.b.textContent = text; } FBF.lives.fill(r, b); flip(r, true); }
  function stack(L) { // tags that would lie on each other: the lower one keeps its place, and the next one goes over it
    L.sort((a, b) => b.y - a.y); for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++) if (Math.abs(L[i].x - L[j].x) < WIDE && Math.abs(L[i].y - L[j].y) < TALL) { L[i].y = L[j].y - TALL; j = -1; } return L; }
  const UP = [];
  function show(T, vp, w, h, list, chase, now) { // a drawn frame. T: the touch's own screen maths (proc/touch.js), vp: the view, w, h: the page's size (px), list: the fighters (proc/gunner.js's team), or null with no flight, chase: the bird that the small viewport follows, or null, now: ms
    if (!S.ui) return; const off = !list || FBF.lives.dark(), look = now - S.t >= BEAT || now < S.t; if (off) { for (const r of ROWS) if (r) { r.id = 0; flip(r, false); } mob(null); return; }
    if (look) { S.t = now; S.L = FBF.birds.lives(); } const of = (id) => S.L.find((q) => q.id === id), talks = !!FBF.talk && FBF.talk.S.id !== ''; UP.length = 0;
    list.forEach((N, i) => { const id = aimed(N); let r = ROWS[i]; if (id && of(id)) { r = row(i, of(id).kind); if (r.id !== id) { r.id = id; r.h = r.p = -1; } r.seen = now; } if (!r || !r.id) return; const b = of(r.id); if (!b || !N.seat || now - r.seen > KEEP) { r.id = 0; flip(r, false); return; }
      FBF.touch.screen(T, vp, N.at[0], N.at[1], N.at[2] + HEAD, w, h); const x = T.s[0], y = T.s[1]; if (T.s[2] < 0.05 || x < 0 || x > w || y < 0 || y > h) { flip(r, false); return; } r.x = Math.max(EDGE, Math.min(w - WIDE - EDGE, x - WIDE / 2)); r.y = y - LIFT; if (look || r.h < 0) FBF.lives.fill(r, b); UP.push(r); });
    for (const r of stack(UP)) { r.e.style.transform = 'translate(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px)'; flip(r, true); }
    if (look) mob(chase && !talks ? of(chase.id) : null, chase); }
  return { attach: attach, show: show, stack: stack, aimed: aimed, rows: () => ROWS, S: S, WIDE: WIDE, TALL: TALL };
})();
