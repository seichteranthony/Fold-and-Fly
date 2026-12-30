// The dart page: its buttons, the fingers on the dart, and the frame loop. The work is in dart.js (the flight) and scene.js (the place).
(function () {
  'use strict';
  const F = FBF, $ = (id) => document.getElementById(id), say = (t) => { if ($('say').textContent !== t) $('say').textContent = t; }, HOLD = 90, KEEL = 44; // px: how near a finger must come to a wing's back edge, and to the tail (build 94's 44)
  let Z = null, last = 0, fps = 60, ms = 0, worst = 0, dead = false, lineAt = 0, wait = true, was = '', log = [], logAt = 0, runs = 0; const hands = new Map();
  const size = () => { const c = $('view'), d = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(c.clientWidth * d)), h = Math.max(1, Math.round(c.clientHeight * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }; // the game's own size of picture
  function fail(e) { dead = true; say('The page stopped: ' + String((e && e.message) || e).slice(0, 300)); }
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; const c = size(), t0 = performance.now(); Z.pause = wait; touch(dt); try { F.darts.frame(Z, c.width, c.height, dt); } catch (e) { fail(e); return; } const t = performance.now() - t0; ms += 0.05 * (t - ms); worst = Math.max(worst * 0.995, t); if (dt > 0) fps += (1 / dt - fps) * 0.05;
    const G = Z.G; if (G.mode !== was) { was = G.mode; $('new').hidden = was !== 'still'; if (was === 'still') say('The dart lies still. Its flight is over.'); else if (!wait) say(''); }
    if (now - logAt > 250 && !wait && was !== 'still') { logAt = now; log.push(row()); if (log.length > 400) log.shift(); } if (now - lineAt > 200) { lineAt = now; $('line').textContent = words(); }
  }
  const high = () => { const c = Z.G.S.c; return c[2] - Z.G.world.h(c[0], c[1]); }, speed = () => Math.hypot(...Z.G.S.u);
  const row = () => { const G = Z.G, w = F.sheet.worn(G.S); return [G.t.toFixed(2), G.mode, speed().toFixed(2), high().toFixed(2), G.flown.toFixed(1), w.creases, w.bend.toFixed(2), G.C.mends, G.clock.s.toFixed(2), Math.round(fps), ms.toFixed(1), G.edge.L.toFixed(0) + '/' + G.edge.R.toFixed(0) + '/' + G.edge.rud.toFixed(0)].join(' '); };
  function words() { const G = Z.G, w = F.sheet.worn(G.S); return speed().toFixed(1) + ' m/s, ' + high().toFixed(1) + ' m up, ' + G.flown.toFixed(0) + ' m far\nCreases: ' + w.creases + '. Charlotte mended ' + G.C.mends + (G.clock.s < 0.45 ? '. Slow motion' : ''); }
  function screen(i) { const S = Z.G.S, x = S.x, v = Z.vp, a = x[3 * i], b = x[3 * i + 1], c = x[3 * i + 2], w = v[3] * a + v[7] * b + v[11] * c + v[15], C = $('view'); return w > 0.01 ? [(0.5 + 0.5 * (v[0] * a + v[4] * b + v[8] * c + v[12]) / w) * C.clientWidth, (0.5 - 0.5 * (v[1] * a + v[5] * b + v[9] * c + v[13]) / w) * C.clientHeight] : null; }
  function gap(L, x, y) { let d = 1e9; for (let i = 0; i + 1 < L.length; i++) { const a = screen(L[i]), b = screen(L[i + 1]); if (!a || !b) continue; const ux = b[0] - a[0], uy = b[1] - a[1], s = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(x - a[0] - s * ux, y - a[1] - s * uy)); } return d; }
  function down(e) { // a finger takes the edge that it touches: the tail, or the back edge of the nearer wing
    if (wait) { wait = false; say(''); return; } if (Z.G.mode !== 'fly') return; const C = Z.G.S.chains, x = e.offsetX, y = e.offsetY, k = gap(C.L.tail, x, y), l = gap(C.L.back, x, y), r = gap(C.R.back, x, y); let id = k < KEEL && k < 0.8 * Math.min(l, r) ? 'rud' : Math.min(l, r) < HOLD ? (l < r ? 'L' : 'R') : null; if (!id) return; if ([...hands.values()].some((h) => h.id === id)) return; $('view').setPointerCapture(e.pointerId); hands.set(e.pointerId, { id: id, x0: x, y0: y, x: x, y: y });
  }
  function touch(dt) { // one finger on a wing bends its edge, and the other wing's edge the other way, so the dart rolls. Two fingers bend each their own. No finger: the edges spring back
    const H = Z.G.hand, on = {}; for (const h of hands.values()) on[h.id] = h; const f = F.dart.drag, G = Z.G; H.rud = on.rud ? f(G, 'rud', on.rud.x - on.rud.x0) : 0; const l = on.L ? f(G, 'L', on.L.y0 - on.L.y) : null, r = on.R ? f(G, 'R', on.R.y0 - on.R.y) : null; H.L = l !== null ? l : r !== null ? -r : 0; H.R = r !== null ? r : l !== null ? -l : 0; for (const e of ['L', 'R', 'rud']) Z.look[e] += ((on[e] ? 0.95 : 0) - Z.look[e]) * (1 - Math.exp(-dt / 0.08));
  }
  function start(f) { runs++; log = []; hands.clear(); wait = false; say(''); was = ''; f(); }
  async function boot() {
    const gpu = await F.gpu.open(size()); gpu.dev.lost.then((i) => fail('the GPU was lost (' + i.message + ')')); gpu.dev.addEventListener('uncapturederror', (e) => fail(e.error)); Z = await F.darts.make(gpu, say); FBF.dartZ = Z; const v = $('view'); v.addEventListener('pointerdown', down); v.addEventListener('pointermove', (e) => { const h = hands.get(e.pointerId); if (h) { h.x = e.offsetX; h.y = e.offsetY; } }); for (const k of ['pointerup', 'pointercancel']) v.addEventListener(k, (e) => hands.delete(e.pointerId));
    $('new').onclick = $('again').onclick = () => start(() => F.darts.again(Z)); for (const k of ['trunk', 'clip', 'dive']) $(k).onclick = () => start(() => F.darts.pose(Z, k)); $('dark').onclick = () => { Z.X.dark = Z.X.dark ? 0 : 1; document.documentElement.toggleAttribute('data-dark', !!Z.X.dark); $('dark').setAttribute('aria-pressed', String(!!Z.X.dark)); };
    $('copy').onclick = async () => { const t = ['Dart page ' + F.DARTLAB + ', ' + Z.gpu.name + ', ' + $('view').width + ' x ' + $('view').height + ', dart ' + (runs + 1) + ', a picture takes the page ' + ms.toFixed(1) + ' ms, the slowest ' + worst.toFixed(0) + ' ms', 'time mode m/s up far creases bend mends clock fps ms edges'].concat(log).join('\n'); try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'The phone did not copy it'; } setTimeout(() => { $('copy').textContent = 'Copy my numbers'; }, 1500); };
    $('foot').hidden = false; say('Tap, and the wind lifts the dart. Then drag the back edge of a wing up or down to steer.'); last = performance.now(); requestAnimationFrame(loop);
  }
  boot().catch(fail);
})();
