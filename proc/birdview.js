// The birds on the screen (build 237): their bodies and what they carry for the renderer (render/bird.js, render/render.js's birds), the warnings on the page, the small viewport that follows the merlin, and the crow's trade.
// The warnings are SKY RATS 6 and build 94's: "every dangerous attack is shown first, near the part that it threatens", "no hit comes from off the screen without an arrow", and none is by sound alone. An amber arrow at the edge points to a merlin that is out of view, a ring closes on the part that it wants
// while a line shows its way: amber and dashed while the bird still follows the plane, red and whole for the last half second, when it is locked. The arrow turns red with it. The crow's arrow is blue-gray.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.birdview = (function () {
  'use strict';
  const F = FBF, B = F.birds, BD = F.bird, NS = 'http://www.w3.org/2000/svg', RED = '#b5321c', AMBER = '#d98a1f', BLUE = '#5b7188', CREAM = '#f7f4ec';
  const V = { buf: null, ink: null, el: null, on: false, warn: false, lock: null }, NOW = [0, 0, 0];

  // ---- The bodies
  function draw(R, eye) { // before a frame's draw, with the eye's place (m)
    const L = B.S.list; if (!L.length && !B.S.bits.length) { if (R.bn > 0) F.render.birds(R, V.buf, V.ink, []); return; }
    if (!V.buf) { V.buf = BD.make(6500); V.ink = BD.inks(1000); } const buf = V.buf, ink = V.ink, out = []; buf.n = 0; ink.n = 0;
    for (const b of L.slice(0, 2)) { const P = B.pose(b), H = b.hold, e = [eye[0], eye[1], eye[2]], q = { at: null, span: b.K.span, seed: P.seed, a: 0, b: 0, t: 0, base: null, has: null };
      if (H) { P.at = [0, 1, 2].map((i) => P.at[i] - H.g[i]); q.a = b.aim.i + 1; q.b = b.aim.j + 1; q.t = 0.5; q.base = H.g; for (let i = 0; i < 3; i++) e[i] -= H.g[i]; } // it hangs on the part as this frame draws it
      const m = BD.draw(buf, b.kind, P), k = BD.strokes(ink, b.kind, P, e); q.at = P.at; q.first = m[0]; q.count = m[1]; q.from = k[0]; q.n = k[1];
      const n0 = buf.n; if (b.has) piece(buf, b.has, B.tipOf(b), [b.R[0], b.R[1], b.R[2]], [0, 1, 2].map((i) => -0.45 * b.R[3 + i] - 0.88 * b.R[6 + i])); else if (b.kind === 'crow' && B.goods(b)) wares(buf, b); if (buf.n > n0) q.has = [n0, buf.n - n0]; out.push(q); }
    if (B.S.bits.length) { const n0 = buf.n; for (const s of B.S.bits) bit(buf, s); out.push({ first: 0, count: 0, from: 0, n: 0, at: [0, 0, 0], span: 1, has: [n0, buf.n - n0] }); }
    F.render.birds(R, buf, ink, out);
  }
  const WOOD = [222, 186, 128], PAPER = [250, 248, 241], HEAD = [196, 52, 40], BAND = [207, 160, 104], line = (p, u, l) => [p[0] + u[0] * l, p[1] + u[1] * l, p[2] + u[2] * l];
  function piece(buf, L, p, x, y) { if (L.stick) { BD.box(buf, line(p, x, -L.stick), line(p, x, L.stick), 0.0012, WOOD); return; } BD.sheet(buf, L.sheet.map((c) => line(line(p, x, c[0]), y, c[1])), PAPER); } // the part that a bird took, in its beak or on its way down: x along its edge, y away from it
  function wares(buf, b) { const p = B.tipOf(b), x = [b.R[0], b.R[1], b.R[2]], f = [b.R[3], b.R[4], b.R[5]], c = line(p, f, -0.006); BD.box(buf, line(c, x, -0.022), line(c, x, 0.018), 0.0011, WOOD); BD.box(buf, line(c, x, 0.018), line(c, x, 0.024), 0.0018, HEAD); // a match, and a rubber band that hangs from it
    let was = null; for (let i = 0; i <= 10; i++) { const a = 2 * Math.PI * i / 10, q = line(line(c, x, -0.010 + 0.0075 * Math.sin(a)), [0, 0, -1], 0.013 - 0.013 * Math.cos(a)); if (was) BD.box(buf, was, q, 0.0009, BAND); was = q; } }
  function bit(buf, s) { const n = s.n, u = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [1, 0, 0], l = Math.hypot(u[0], u[1], u[2]), a = [u[0] / l, u[1] / l, u[2] / l], c = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], cs = Math.cos(s.a), sn = Math.sin(s.a), y = [0, 1, 2].map((i) => c[i] * cs + n[i] * sn);
    if (s.has) { piece(buf, s.has, s.p, a, y); return; } const k = s.s * (1 - 0.6 * s.t / s.life), w = k * s.wide; BD.sheet(buf, [[-1, -0.15], [0.1, -0.55], [1, 0.1], [-0.35, 0.45]].map((q) => line(line(s.p, a, q[0] * w), y, q[1] * k)), s.col); } // a torn sliver of the bird's cut paper, turning as it falls

  // ---- The marks on the page
  function make(tag, at, up) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); up.appendChild(e); return e; }
  function attach(ui, pip) { // the marks' layer over the picture, and the crow's panel
    const s = document.createElementNS(NS, 'svg'), E = V.el = { ui: ui, pip: pip, svg: s, arrow: [] }; s.id = 'birdMarks'; s.setAttribute('aria-hidden', 'true'); ui.insertBefore(s, ui.firstChild);
    E.lane0 = make('path', { fill: 'none', stroke: CREAM, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.7 }, s); E.lane = make('path', { fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '9 8', 'stroke-linecap': 'round' }, s);
    E.ring0 = make('circle', { fill: 'none', stroke: CREAM, 'stroke-width': 7, opacity: 0.8 }, s); E.ring = make('circle', { fill: 'none', stroke: RED, 'stroke-width': 3.5 }, s);
    for (let i = 0; i < 2; i++) E.arrow.push(make('path', { d: 'M20 0 L-10 -13 L-4 0 L-10 13 Z', stroke: CREAM, 'stroke-width': 3, 'stroke-linejoin': 'round' }, s));
    E.shop = document.createElement('div'); E.shop.id = 'crowMark'; E.shop.hidden = true; E.shop.innerHTML = '<i class="st"></i><i class="bd"></i>'; ui.appendChild(E.shop);
    E.panel = document.createElement('div'); E.panel.id = 'crow'; E.panel.hidden = true; E.panel.setAttribute('role', 'dialog'); E.panel.setAttribute('aria-label', 'Trade with the crow'); ui.appendChild(E.panel); hide(true); }
  const show = (e, on) => { const v = on ? 'inline' : 'none'; if (e.style.display !== v) e.style.display = v; };
  function hide(all) { const E = V.el; if (!E) return; for (const e of [E.lane, E.lane0, E.ring, E.ring0, ...E.arrow]) show(e, false); if (all && !E.shop.hidden) E.shop.hidden = true; warn(false); }
  function warn(on) { const p = V.el && V.el.pip; if (V.warn !== on) { V.warn = on; if (p) p.classList.toggle('warn', on); } }
  function marks(T, vp, w, h, W) { // once a drawn frame. T: the touch's own screen maths (proc/touch.js), vp the view, w and h the page's size (px), W the birds' world (none: no flight)
    const E = V.el; if (!E) return; const L = W ? B.S.list : []; if (!L.length) { if (V.on) { V.on = false; hide(true); F.pip.bird(0); } return; } V.on = true;
    const see = (p) => { F.touch.screen(T, vp, p[0], p[1], p[2], w, h); return [T.s[0], T.s[1], T.s[2]]; }; let ring = null, lane = null, shop = null, chase = null; let n = 0;
    for (const b of L.slice(0, 2)) { const red = b.st === 'tell' || b.st === 'dash', q = see(b.p); let x = q[0], y = q[1]; const pad = 26, out = q[2] < 0.05 || x < 8 || x > w - 8 || y < 8 || y > h - 8;
      if (red && b.lane) { const g = see(b.lane[1]); ring = [g[0], g[1], b.st === 'tell' ? 1 - b.t / B.N.tell : 0, g[2]]; lane = [b.lane[0], b.lane[1], !!b.g0, b.lane[2]]; }
      if (b.kind === 'merlin' && !b.limp && b.st !== 'leave' && b.st !== 'rest') chase = b;
      if (b.kind === 'crow' && !out && B.goods(b) && (b.st === 'beside' || b.st === 'stand') && !B.S.deal) shop = [x, y, q[2]];
      if (out && b.st !== 'leave' && b.st !== 'fall' && b.st !== 'rest') { const M = vp, c = q[2] < 0.05 ? dirOf(M, b.p, w, h) : [x - w / 2, y - h / 2], k = Math.min((w / 2 - pad) / Math.max(1e-3, Math.abs(c[0])), (h / 2 - pad) / Math.max(1e-3, Math.abs(c[1]))); x = w / 2 + c[0] * k; y = h / 2 + c[1] * k; const a = E.arrow[n++], pulse = red ? 1.25 + 0.2 * Math.sin(b.t * 20) : 1; a.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (Math.atan2(c[1], c[0]) * 57.2958).toFixed(1) + ') scale(' + pulse.toFixed(2) + ')'); const col = b.kind === 'crow' ? BLUE : red ? RED : AMBER; if (a.getAttribute('fill') !== col) a.setAttribute('fill', col); show(a, true); } }
    for (; n < 2; n++) show(E.arrow[n], false);
    const rg = ring && ring[3] > 0.05; show(E.ring, rg); show(E.ring0, rg); if (rg) { const r = (16 + 46 * ring[2]).toFixed(1); for (const e of [E.ring, E.ring0]) { e.setAttribute('cx', ring[0].toFixed(1)); e.setAttribute('cy', ring[1].toFixed(1)); e.setAttribute('r', r); } } // it closes on the part, down to it as the dash begins
    let d = ''; if (lane) for (let i = 0; i <= 10; i++) { const u = i / 10, p = [0, 1, 2].map((k) => lane[0][k] + (lane[1][k] - lane[0][k]) * u + (k === 2 ? 4 * lane[3] * u * (1 - u) : 0)), q = see(p); if (q[2] > 0.05) d += (d ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } show(E.lane, d.length > 12); show(E.lane0, d.length > 12); if (d.length > 12) { E.lane.setAttribute('d', d); E.lane0.setAttribute('d', d); } if (lane && V.lock !== lane[2]) { V.lock = lane[2]; const c = V.lock ? RED : AMBER; E.lane.setAttribute('stroke', c); E.ring.setAttribute('stroke', c); if (V.lock) E.lane.removeAttribute('stroke-dasharray'); else E.lane.setAttribute('stroke-dasharray', '9 8'); } // dashed and amber while it still follows the plane; whole and red once it is locked: now a turn leaves it
    warn(!!lane); if (chase) F.pip.bird(1, chase.hold ? chase.hold.g : chase.p, chase.st === 'hold' ? W.ahead : chase.fw, chase.K.span); else F.pip.bird(0);
    if (E.shop.hidden === !!shop) E.shop.hidden = !shop; if (shop) { V.shop = shop; E.shop.style.transform = 'translate(' + shop[0].toFixed(1) + 'px,' + Math.max(44, shop[1] - 46).toFixed(1) + 'px)'; } else V.shop = null; }
  function dirOf(M, p, w, h) { const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]; return [x * w, -y * h]; } // the way on the screen to a place behind the eye

  // ---- The crow's trade. NAME: its goods as the page names them
  const NAME = { sticks: ['stick', 'sticks', 'st'], paper: ['paper', 'papers', 'pa'], bands: ['band', 'bands', 'bd'] }, said = (q) => B.KINDS.filter((k) => q[k] > 0).map((k) => q[k] + ' ' + NAME[k][q[k] === 1 ? 0 : 1]).join(', ');
  function tap(x, y) { const s = V.shop; return !!s && Math.hypot(x - s[0], y - s[1]) < 70 + 60 / Math.max(0.5, s[2]); } // does a tap take the crow, or its goods over it
  function trade(have, W, hold) { // the panel opens over the flight. have: what the player has on board; hold(on): the game's clock waits while it is open
    if (B.S.deal || !B.open(have)) return false; V.W = W; V.hold = hold; hold(true); V.el.panel.hidden = false; paint(); return true; }
  function shut(buy) { const r = B.close(V.W, buy); V.el.panel.hidden = true; if (V.hold) V.hold(false); return r; }
  function button(up, text, press, cls) { const b = document.createElement('button'); b.textContent = text; if (cls) b.className = cls; b.onclick = press; up.appendChild(b); return b; }
  function paint() { const D = B.S.deal, p = V.el.panel; if (!D) return; p.textContent = ''; const f = B.fair(D), div = (up, cls, text) => { const e = document.createElement('div'); if (cls) e.className = cls; if (text) e.textContent = text; up.appendChild(e); return e; };
    if (D.review) { div(p, 'h', 'Look it over'); div(p, 'say', 'You get ' + said(D.get) + '.'); div(p, 'say', 'You give ' + said(D.give) + '.'); if (f.much) div(p, 'say much', 'That is more than twice what the crow asks.'); const r = div(p, 'seg'); button(r, 'Back', function () { D.review = false; paint(); }); button(r, f.much ? 'Give it anyway' : 'Trade', function () { shut(true); }, 'buy on'); return; }
    div(p, 'h', 'The crow trades'); const table = (mine, title) => { div(p, 't', title); for (const k of B.KINDS) { const q = mine ? D.give : D.get, most = mine ? D.have[k] : D.pile[k], row = div(p, 'r'), i = document.createElement('i'); i.className = NAME[k][2]; row.appendChild(i); div(row, 'n', NAME[k][1]); div(row, 'of', String(most - q[k])); const a = button(row, '\u2212', function () { if (B.put(D, mine, k, -1)) paint(); }), c = div(row, 'v', String(q[k])), z = button(row, '+', function () { if (B.put(D, mine, k, 1)) paint(); }); a.disabled = q[k] <= 0; z.disabled = q[k] + B.STEP[k] > most; a.setAttribute('aria-label', 'Less ' + NAME[k][1]); z.setAttribute('aria-label', 'More ' + NAME[k][1]); c.classList.toggle('on', q[k] > 0); } };
    table(false, 'Pull from its pile'); table(true, 'Play from yours'); const bar = div(p, 'bar'), fill = div(bar, 'fill'); fill.style.width = (100 * Math.min(1, f.share)).toFixed(0) + '%'; fill.classList.toggle('ok', f.ok); div(p, 'say', !(f.get > 0) ? 'Pull something that you want.' : f.ok ? 'The crow nods.' : 'It wants more for that.');
    const r = div(p, 'seg'); button(r, 'No trade', function () { shut(false); }); const buy = button(r, 'Buy', function () { D.review = true; paint(); }, 'buy' + (f.ok ? ' on' : '')); buy.disabled = !f.ok; }
  return { V: V, draw: draw, attach: attach, marks: marks, tap: tap, trade: trade, shut: shut, paint: paint, hide: hide };
})();
