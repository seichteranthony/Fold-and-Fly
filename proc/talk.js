// The crew's talk: who says what, for how long, and what the small viewport looks at meanwhile. render/bubble.js draws the words, and proc/says.js knows the characters and their moments.
// Tony, 2026-12-26: "The second viewport looks at the speaking character and we speech bubble off them over the main window." And to whether the game flies on or stops while they talk: "Fly on".
//   FBF.talk.cast(id, { name, tall, side, rise, see(o) })   a character that can talk. see(o) puts the place of the mouth (m, in the world) into o.mouth and the way that the face looks into o.way, -1 into o.up for one who hangs upside down, and gives false while the character is not there.
//                                                            tall: how much of the character the viewport shows from top to bottom (m). side, rise: how far to the face's right and how far up the eye stands, as shares of its way in front
//                                                            cam(q), in place of tall, side and rise: a camera of its own puts its place into q.eye, what stands in its middle into q.mid and its up into q.top, and spot is where the mouth stands in its picture (-1 to 1, from its middle). Remy has one (proc/kitchen.js)
//   FBF.talk.pin(id)                                         whom the viewport stays with while nobody speaks (a double tap picked him), or ''
//   FBF.talk.hold(id, tall)                                  the same while a page about them is open, with tall m of them in sight, or ''
//   FBF.talk.say(id, words)                                  one line. It is dropped while someone talks or a bird warns, since a joke may never hide a warning (docs/FBF_characters.md, "Rules for every line")
//   FBF.talk.scene([[id, words], ...])                       lines that belong together. They wait for a bird that warns, and go on after it
// A body of the crew needs nothing more: it calls cast once, and any code may let it talk.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.talk = (function () {
  'use strict';
  const LENS = 40 * Math.PI / 180, MOUTH = [-0.175, -0.12], GLIDE = 0.45, OPEN = 0.3, GAP = 0.25, NAME = 1.6, TURN = 0.25, LOW = 0.01, NEAR = 0.008; // the viewport's lens on a face, and where the mouth stands in it (-1 to 1, from its middle); s in which its eye goes to the speaker and back, and from then until the bubble opens; s between two bubbles; s that the name shows; s in which the eye follows a face that turns; m that the eye stays over the ground, and how near the lens sees (m). The numbers are Claude's
  const last = (t) => Math.max(2.2, Math.min(7, 1.1 + 0.058 * t.length)); // how long a bubble stands (s): some 17 letters a second and a moment to find it
  const C = new Map(), Q = [], S = { id: '', words: '', t: 0, end: 0, open: false, wait: false, told: '', low: 0, wide: 0, under: 0, floor: Infinity, named: 0, lead: 0 }; // Q: the bubbles still to come, [id, words, wait]. t: the page's time as this one began (s), end: as it ends. told: whose name showed. low, wide: where the bubble stands. under, floor: how far down the status icons under the viewport reach now, and how far down a bubble may reach (px)
  const o = { mouth: [0, 0, 0], way: [0, 1, 0], up: 1 }, way = [0, 1, 0], from = new Float64Array(6), cur = new Float64Array(6); let lift = 1, mix = 0, was = '', now0 = 0, gone = false, place = null, pinned = '', held = '', heldTall = 0;
  const top = [0, 0, 1], top0 = [0, 0, 1], cam = { eye: [0, 0, 0], mid: [0, 0, 0], top: [0, 0, 1] }; // the picture's up now, and as this look began
  function cast(id, c) { C.set(id, Object.assign({ name: id, tall: 0.06, side: -0.75, rise: 0.12 }, c)); }
  const here = (id) => { o.up = 1; return C.has(id) && C.get(id).see(o) !== false; };
  const fits = (w) => FBF.bubble.top(S.under) + FBF.bubble.tall(w) <= S.floor; // it would cover nothing that the pilot has to read
  function say(id, words) { if (S.id || Q.length || S.warn || !here(id) || !FBF.bubble.pages(words).every(fits)) return false; for (const p of FBF.bubble.pages(words)) Q.push([id, p, false]); return true; }
  function scene(L) { if (S.id || Q.length) return false; for (const [id, w] of L) for (const p of FBF.bubble.pages(w)) Q.push([id, p, true]); return true; }
  function close() { FBF.bubble.hide(); S.id = ''; S.open = false; S.end = now0; }
  function stop() { Q.length = 0; if (S.id) close(); }
  function tick(now, E) { // a drawn frame. now: the page's time (s). E holds whether the viewport shows (on), whether a bird warns or the page shows what the pilot has to read there (warn), how far down a bubble may reach (floor, px), the screen's width (wide, px), the viewport's left edge on it (left) with its width and height (size), and what the status icons take of the place under it (low, out: proc/signs.js's room)
    now0 = now; S.warn = E.warn; S.under = E.low; S.floor = E.floor; if (!E.on) { stop(); return; }
    if (S.id && (E.warn || !fits(S.words) || !here(S.id))) { if (S.wait) Q.unshift([S.id, S.words, true]); else Q.length = 0; close(); }
    if (S.id) { const c = C.get(S.id); if (S.open && (E.wide !== S.wide || FBF.bubble.top(E.low) > FBF.bubble.top(S.low))) S.open = false; /* the phone turned, or a new row of icons came: the bubble opens anew at its new place. Where icons go, it stays */ if (!S.open && now - S.t >= S.lead) { S.open = true; S.wide = E.wide; S.low = E.low; const at = c.spot || MOUTH; place = [E.left + (0.5 + 0.5 * at[0]) * E.size[0], (0.5 - 0.5 * at[1]) * E.size[1]]; const s = last(S.words); S.end = now + s; FBF.bubble.show(S.words, place, { wide: E.wide, low: E.low, out: E.out, s: s, seed: 3 + S.words.length % 7 }); if (S.told !== S.id) { S.told = S.id; FBF.bubble.name(c.name); S.named = now + NAME; } }
      if (S.named && now > S.named) { S.named = 0; FBF.bubble.name(''); } if (S.open && now > S.end) close(); }
    if (!S.id && Q.length && !E.warn && now - S.end > GAP) { const q = Q[0]; if (!here(q[0])) { Q.shift(); return; } if (!fits(q[1])) return; Q.shift(); S.lead = was === q[0] && mix > 0.99 ? 0 : OPEN; S.id = q[0]; S.words = q[1]; S.wait = q[2]; S.t = now; S.open = false; }
    if (!S.id && !Q.length) S.told = ''; }
  function eye(e, at, floor, dt) { // the viewport's eye (proc/pip.js's e: its place, its aim, its lens) on the one who speaks: it glides there from where it looked, and back. at: the plane's middle, floor: the ground's height there. True: it changed e
    const to = S.id || (Q.length && !S.warn ? was : '') || (held && here(held) ? held : '') || (pinned && here(pinned) ? pinned : ''); if (!to && mix <= 0) { was = ''; top[0] = 0; top[1] = 0; top[2] = 1; return false; }
    if (to && to !== was) { for (let i = 0; i < 6; i++) from[i] = (was || mix > 0 ? cur[i] : e[i] - at[i % 3]); mix = 0; gone = false; was = to; keep(); here(to); for (let i = 0; i < 3; i++) way[i] = o.way[i]; lift = o.up; }
    if (!to && !gone) { gone = true; mix = 1; keep(); for (let i = 0; i < 6; i++) from[i] = cur[i]; } if (to && gone) { gone = false; keep(); for (let i = 0; i < 6; i++) from[i] = cur[i]; mix = 0; }
    mix = gone ? Math.max(0, mix - dt / GLIDE) : Math.min(1, mix + dt / GLIDE); const k = gone ? 1 - mix : mix, u = k * k * (3 - 2 * k); // u: from where it was (0) to where it goes (1)
    if (gone) { for (let i = 0; i < 6; i++) { cur[i] = from[i] + (e[i] - at[i % 3] - from[i]) * u; e[i] = at[i % 3] + cur[i]; } e[6] = LENS + (e[6] - LENS) * u; turn(0, 0, 1, u); return true; }
    const c = C.get(to); let up = null; if (c.cam) { if (c.cam(cam)) for (let i = 0; i < 3; i++) { T6[i] = cam.eye[i] - at[i]; T6[3 + i] = cam.mid[i] - at[i]; } up = cam.top; } else if (here(to)) { const g = 1 - Math.exp(-dt / TURN); let l = 0; lift += (o.up - lift) * g; for (let i = 0; i < 3; i++) { way[i] += (o.way[i] - way[i]) * g; l += way[i] * way[i]; } l = Math.sqrt(l) || 1; const f = Math.hypot(way[0], way[1]) || 1e-6, fx = way[0] / f, fy = way[1] / f; let zx = fx + c.side * fy, zy = fy - c.side * fx, zz = c.rise * lift; l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l; // z: from the face to the eye
      const xl = Math.hypot(zx, zy) || 1e-6, xx = -zy / xl, xy = zx / xl, yx = -zz * xy, yy = zz * xx, yz = zx * xy - zy * xx, hh = 0.5 * (to === held ? heldTall : c.tall), hw = hh * e[7], d = hh / Math.tan(LENS / 2), a = -MOUTH[0] * hw, b = -MOUTH[1] * hh, m = [o.mouth[0] + a * xx + b * yx, o.mouth[1] + a * xy + b * yy, o.mouth[2] + b * yz]; // x and y: the picture's right and up. m: what stands in its middle, so that the mouth stands at MOUTH
      T6[0] = m[0] + d * zx; T6[1] = m[1] + d * zy; T6[2] = Math.max(m[2] + d * zz, floor + LOW); T6[3] = m[0]; T6[4] = m[1]; T6[5] = m[2]; for (let i = 0; i < 6; i++) T6[i] -= at[i % 3]; }
    for (let i = 0; i < 6; i++) { cur[i] = from[i] + (T6[i] - from[i]) * u; e[i] = at[i % 3] + cur[i]; } e[6] += (LENS - e[6]) * u; turn(up ? up[0] : 0, up ? up[1] : 0, up ? up[2] : 1, u); return true; }
  const T6 = new Float64Array(6);
  function keep() { for (let i = 0; i < 3; i++) top0[i] = top[i]; }
  function turn(x, y, z, u) { top[0] = top0[0] + (x - top0[0]) * u; top[1] = top0[1] + (y - top0[1]) * u; top[2] = top0[2] + (z - top0[2]) * u; const l = Math.hypot(top[0], top[1], top[2]); if (l > 1e-3) { top[0] /= l; top[1] /= l; top[2] /= l; } else { top[0] = x; top[1] = y; top[2] = z; } } // the picture's up, on its way with the eye
  function pin(id) { pinned = id; }
  function hold(id, tall) { held = id; heldTall = tall; } // while a page about this character is open, the viewport stays with them and shows so many m of them from top to bottom (the crow's shop: render/shop.js). '': no more
  function open() { return S.open ? 0.5 + 0.5 * Math.sin(now0 * 19) * Math.sin(now0 * 7.3 + 1) : 0; } // how far the speaker's mouth is open now (0 to 1), for a body that has one
  const other = (id) => S.id !== '' && S.id !== id; // somebody else speaks
  return { cast: cast, pin: pin, hold: hold, top: top, say: say, scene: scene, stop: stop, tick: tick, eye: eye, open: open, here: here, other: other, S: S, NEAR: NEAR };
})();
