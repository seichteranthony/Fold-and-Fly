// The page's buttons, its clock and its camera.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), cv = $('c'), g = cv.getContext('2d'), VIEWS = [['Behind', -0.5, 0.26], ['Front', Math.PI - 0.0001, 0.2], ['Top', 0, 1.45]];
  let clips = null, C = null, t = 0, play = false, slow = false, bodies = 1, ends = 'up', view = 0, yaw = VIEWS[0][1], pitch = VIEWS[0][2], ty = yaw, tp = pitch, zoom = 0, mine = 1, last = 0, clock = 0, worst = 0, held = false, next = '';
  const name = (what) => (what === 'ends' ? (ends === 'up' ? 'flat' : 'up') + (bodies === 2 ? '2' : '') : (bodies === 1 ? 'split' : 'join') + (ends === 'flat' ? 'F' : ''));
  const text = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  function labels() { text($('ends'), ends === 'up' ? 'Lay the wing ends flat' : 'Raise the wing ends'); text($('body'), bodies === 1 ? 'Split the body in two' : 'Bring the bodies together'); $('ends').disabled = $('body').disabled = play; }
  function go(what) { if (play || !clips) return; C = clips[name(what)]; t = 0; worst = 0; play = true; next = what; labels(); }
  function done() { if (next === 'ends') ends = ends === 'up' ? 'flat' : 'up'; else if (next) bodies = 3 - bodies; next = ''; play = false; labels(); } // the buttons name the next move once this one is over
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
  function frame(now) { const dt = Math.min(0.1, (now - last) / 1000 || 0), sp = slow ? 0.25 : 1; last = now; clock += dt * sp; requestAnimationFrame(frame); if (!C) return;
    if (play && !held) { t += dt * sp * MOVES.FPS; if (t >= C.n - 1) { t = C.n - 1; done(); } }
    const p = MOVES.pose(C, t), k = Math.min(1, dt * 7); yaw += (ty - yaw) * k; pitch += (tp - pitch) * k; const d = cv.width / (cv.clientWidth || cv.width), want = MOVES.fit(p, { yaw: yaw, pitch: pitch }, cv.width / d, cv.height / d); zoom = zoom ? zoom + (want - zoom) * Math.min(1, dt * 4) : want; g.setTransform(d, 0, 0, d, 0, 0); MOVES.draw(g, cv.width / d, cv.height / d, p, { yaw: yaw, pitch: pitch, zoom: zoom * mine }, clock);
    let w = 0; for (let i = 0; i <= Math.floor(t); i++) w = Math.max(w, C.f.bend[i]); text($('say'), MOVES.caption(p)); text($('glue'), Math.round(100 * w) + '%'); text($('ends2'), String(p.ends)); text($('v'), p.v.toFixed(1) + ' m/s'); text($('bank'), Math.abs(p.bank).toFixed(0) + '°'); if (!held) $('at').value = String(Math.round(1000 * t / (C.n - 1))); }
  function start(head, body) { clips = MOVES.read(head, body); C = clips.flat; t = 0; labels(); }
  const inflate = async (b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  async function load() { const r = await fetch('moves.bin?v=' + document.documentElement.dataset.v); if (!r.ok) throw new Error('moves.bin: ' + r.status); const f = await r.arrayBuffer(), v = new DataView(f), a = v.getUint32(0, true), b = v.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(await inflate(f.slice(8, 8 + a)))), d = await inflate(f.slice(8 + a, 8 + a + b)); start(h, new Int16Array(d.buffer, 0, d.length >> 1)); }
  $('ends').onclick = () => go('ends'); $('body').onclick = () => go('body'); $('slow').onclick = () => { slow = !slow; $('slow').setAttribute('aria-pressed', String(slow)); }; $('again').onclick = () => { if (C) { t = 0; play = true; labels(); } }; $('view').onclick = () => { view = (view + 1) % VIEWS.length; ty = VIEWS[view][1]; tp = VIEWS[view][2]; mine = 1; text($('view'), 'View: ' + VIEWS[view][0]); };
  $('at').oninput = () => { if (C) { held = true; t = +$('at').value / 1000 * (C.n - 1); } }; $('at').onchange = () => { held = false; if (C && t < C.n - 1) { play = true; labels(); } };
  const fingers = new Map(); let gap = 0; cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
  cv.onpointermove = (e) => { const q = fingers.get(e.pointerId); if (!q) return; if (fingers.size === 1) { ty -= (e.clientX - q[0]) * 0.008; tp = Math.max(-0.4, Math.min(1.5, tp + (e.clientY - q[1]) * 0.006)); } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { const [a, b] = [...fingers.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) mine = Math.max(0.6, Math.min(4, mine * l / gap)); gap = l; } };
  cv.onpointerup = cv.onpointercancel = (e) => { fingers.delete(e.pointerId); gap = 0; }; window.addEventListener('resize', size); size(); requestAnimationFrame(frame); load().catch((e) => { text($('say'), 'The flights did not load: ' + e.message + '. Reload the page.'); });
})();
