// The forest lab's page: its buttons, the fingers on the picture, and the frame loop. The work is in forestlab/lab.js, and the live plane's in forestlab/fly.js.
(function () {
  'use strict';
  const F = FBF, $ = (id) => document.getElementById(id), say = (t) => { $('say').textContent = t; }, press = (id, on) => $(id).setAttribute('aria-pressed', on ? 'true' : 'false'); let Z = null, busy = false, last = 0, fps = 0, dead = false, lineAt = 0, next = null, test = false;
  const size = () => { const c = $('view'), d = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(c.clientWidth * d)), h = Math.max(1, Math.round(c.clientHeight * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }; // the game's own size of picture (proc/main.js)
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); if (busy) { last = now; return; } F.sample.start(); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), was = last; last = now; const c = size(); try { F.forest.frame(Z, c.width, c.height, dt, now); } catch (e) { fail(e); return; } F.sample.done((now - was) / 1000); F.grip.show(Z.G.T, Z.G.ring, Z.G.fn, F.nav.vp, c.clientWidth, c.clientHeight, now / 1000, live() && !test && !Z.wait && F.fly.flying(Z.G)); $('veil').style.opacity = String(Z.veil); if (next) { const f = next; next = null; f(); }
    if (dt > 0) fps += (1 / dt - fps) * 0.05; if (now - lineAt > 200) { lineAt = now; const g = Z.gms; $('line').textContent = Z.i === 3 ? Math.round(fps) + ' fps. ' + F.forest.now(Z) : 'GPU ' + (g === g ? g.toFixed(2) + ' ms a picture' : Z.q ? '...' : 'gives no time here') + ' · ' + Math.round(fps) + ' fps\n' + F.forest.now(Z); }
  }
  function fail(e) { dead = true; $('foot').hidden = true; say('The page stopped: ' + String((e && e.message) || e).slice(0, 300)); if (next) { const f = next; next = null; f(e || new Error('no reason given')); } }
  const live = () => Z.i === 3, HINT = 'Forest lab ' + F.FORESTLAB + '. Tap to fly. Drag the edge of a wing or of the tail to steer.';
  function wait(on) { Z.wait = on; say(on ? HINT : ''); } // the plane waits in the air for the first tap
  function gas(v) { $('gas').value = String(v); $('gasOut').textContent = v + '%'; }
  function hands() { // the game's own touch controls (proc/touch.js): a finger near the trailing edge of a wing, the tail or a fin takes it
    const c = $('view'), G = Z.G, at = (f, e) => f(G.T, e.pointerId, e.offsetX, e.offsetY, c.clientWidth, c.clientHeight, F.nav.vp, F.nav.eye, G.ring, G.fn, performance.now() / 1000);
    c.addEventListener('pointerdown', (e) => { if (!live() || test) return; if (Z.wait) wait(false); if (F.fly.flying(G) && at(F.touch.down, e)) c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', (e) => { if (live()) at(F.touch.move, e); }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => { if (live()) F.touch.up(G.T, e.pointerId); });
    F.grip.attach($('grip')); $('gas').oninput = () => { const v = +$('gas').value; $('gasOut').textContent = v + '%'; F.inputs.push(G.I, 10, 0, v / 100, 0, performance.now()); }; $('again').onclick = () => { F.fly.again(G); gas(50); wait(false); };
  }
  function fingers() { // one finger turns the view, two bring it nearer
    const c = $('view'), P = new Map(); const gap = () => { const a = [...P.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }; let g0 = 0, z0 = 1;
    c.addEventListener('pointerdown', (e) => { if (live()) return; c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { g0 = gap(); z0 = Z.C.zoom; } });
    c.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 1) { Z.C.yaw += (e.clientX - p[0]) * 0.007; Z.C.pit = Math.max(-0.6, Math.min(1.1, Z.C.pit + (e.clientY - p[1]) * 0.005)); } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2 && g0 > 0) Z.C.zoom = Math.max(0.4, Math.min(3, z0 * g0 / Math.max(20, gap()))); });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => { P.delete(e.pointerId); g0 = 0; }); c.addEventListener('wheel', (e) => { e.preventDefault(); Z.C.zoom = Math.max(0.4, Math.min(3, Z.C.zoom * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  }
  const off = (on) => { for (const b of document.querySelectorAll('#foot button, #foot input')) b.disabled = on; };
  async function measure() { busy = true; const c = size(); off(true); say('Measuring. Keep the page open.'); const i = Z.i, m = [], bad = []; let l = null; const part = async (name, f) => { try { await f(); } catch (e) { bad.push(name + ' stopped: ' + String((e && e.message) || e).slice(0, 300)); } }; // a part that fails says so on the sheet, and the numbers of the others stay
    try { await part('The pictures', () => F.sample.pictures(Z, c.width, c.height, (k) => say('Measuring the picture. ' + k), null, m)); say(''); test = true; busy = false; gas(50); $('foot').hidden = true; await part('The flight', async () => { l = await F.sample.flight(Z, () => new Promise((r, no) => { next = (e) => (e ? no(e) : r()); })); }); busy = true; $('sheet').querySelector('textarea').value = F.sample.report(Z, m, l, c.width, c.height, bad); F.forest.pick(Z, i); $('sheet').hidden = false; $('foot').hidden = dead; } catch (e) { fail(e); } off(false); test = false; busy = false; marks(); if (live() && !dead) wait(true); }
  function marks() { for (let i = 0; i < 4; i++) press('t' + i, Z.i === i); $('flyRow').hidden = !live(); $('timeRow').hidden = live(); press('hold', Z.pause); press('dark', !!Z.X.dark); $('season').textContent = F.land.SEASONS[Z.seaTo % 4]; }
  async function boot() {
    const b = atob($('tape').textContent.trim()), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); const takes = F.tape.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const gpu = await F.gpu.open(size()); gpu.dev.lost.then((i) => fail('the GPU was lost (' + i.message + ')')); gpu.dev.addEventListener('uncapturederror', (e) => fail(e.error)); say('Planting the forest'); await new Promise((r) => setTimeout(r, 30)); Z = await F.forest.make(gpu, takes); FBF.forestZ = Z;
    for (let i = 0; i < 4; i++) $('t' + i).onclick = () => { Z.C.yaw = 0; Z.C.pit = 0; F.forest.pick(Z, i); gas(50); wait(i === 3); marks(); }; $('hold').onclick = () => { Z.pause = !Z.pause; marks(); }; $('dark').onclick = () => { Z.X.dark = Z.X.dark ? 0 : 1; document.documentElement.toggleAttribute('data-dark', !!Z.X.dark); marks(); };
    $('season').onclick = () => { Z.seaTo = Math.floor(Z.seaTo + 1); marks(); };
    $('home').onclick = () => { Z.C.yaw = 0; Z.C.pit = 0; Z.C.zoom = 1; }; $('time').oninput = () => { Z.speed = +$('time').value / 100; $('timeOut').textContent = $('time').value + '%'; }; $('measure').onclick = measure; $('shut').onclick = () => { $('sheet').hidden = true; };
    $('copy').onclick = async () => { const t = $('sheet').querySelector('textarea'); try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand('copy'); } $('copy').textContent = 'Copied'; setTimeout(() => { $('copy').textContent = 'Copy my numbers'; }, 1500); };
    fingers(); hands(); F.forest.pick(Z, 3); marks(); $('foot').hidden = false; wait(true); last = performance.now(); requestAnimationFrame(loop);
  }
  boot().catch(fail);
})();
