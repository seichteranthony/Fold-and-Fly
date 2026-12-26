// The brush lab's page: its buttons, the fingers on the picture, and the frame loop. The work is in brushlab/lab.js.
(function () {
  'use strict';
  const F = FBF, $ = (id) => document.getElementById(id), say = (t) => { $('say').textContent = t; }, press = (id, on) => $(id).setAttribute('aria-pressed', on ? 'true' : 'false'); let Z = null, busy = false, last = 0, fps = 0, dead = false, lineAt = 0;
  const size = () => { const c = $('view'), d = Math.min(window.devicePixelRatio || 1, 3), w = Math.max(1, Math.round(c.clientWidth * d)), h = Math.max(1, Math.round(c.clientHeight * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }; // the game's own size of picture (proc/main.js)
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); if (busy) { last = now; return; } const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; const c = size(); try { F.lab.frame(Z, c.width, c.height, dt); } catch (e) { fail(e); return; }
    if (dt > 0) fps += (1 / dt - fps) * 0.05; if (now - lineAt > 300) { lineAt = now; const g = Z.gms[Z.brush ? 'brush' : 'plain']; $('line').textContent = (Z.brush ? 'Brush' : 'The game today') + ' · GPU ' + (g === g ? g.toFixed(2) + ' ms a picture' : Z.q ? '...' : 'gives no time here') + (Z.brush ? steps() : '') + ' · ' + Math.round(fps) + ' fps · time ' + Math.round(100 * Z.s * Z.speed) + '%'; }
  }
  function steps() { const S = Z.X.S; let a = 0, b = 0; for (const k in S.got) { a += S.got[k]; b += S.asked[k]; } return ' · ' + a + ' of ' + b + ' steps'; } // the painter's steps in the newest picture
  function fail(e) { dead = true; $('foot').hidden = true; say('The page stopped: ' + String((e && e.message) || e).slice(0, 300)); }
  function fingers() { // one finger turns the view, two bring it nearer
    const c = $('view'), P = new Map(); const gap = () => { const a = [...P.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }; let g0 = 0, z0 = 1;
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { g0 = gap(); z0 = Z.C.zoom; } });
    c.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 1) { Z.C.yaw += (e.clientX - p[0]) * 0.007; if (Z.i === 0) Z.C.yaw = Math.max(-1.75, Math.min(1.75, Z.C.yaw)); Z.C.pit = Math.max(-0.45, Math.min(1.1, Z.C.pit + (e.clientY - p[1]) * 0.005)); } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2 && g0 > 0) Z.C.zoom = Math.max(0.12, Math.min(4, z0 * g0 / Math.max(20, gap()))); });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => { P.delete(e.pointerId); g0 = 0; }); c.addEventListener('wheel', (e) => { e.preventDefault(); Z.C.zoom = Math.max(0.12, Math.min(4, Z.C.zoom * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  }
  async function measure() { busy = true; const c = size(), T = { high: 'high flight', fly: 'flight', crash: 'crash' }; for (const b of document.querySelectorAll('#foot button, #foot input')) b.disabled = true; say('Measuring. Keep the page open.');
    try { const m = await F.lab.measure(Z, c.width, c.height, (k, n) => say('Measuring the ' + T[k] + ': ' + n.trim())); $('sheet').querySelector('textarea').value = F.lab.report(Z, m, c.width, c.height); say(''); $('sheet').hidden = false; } catch (e) { fail(e); } for (const b of document.querySelectorAll('#foot button, #foot input')) b.disabled = false; busy = false; marks(); }
  function marks() { for (let i = 0; i < 5; i++) press('t' + i, Z.i === i); press('hold', Z.pause); press('brush', Z.brush); $('brush').textContent = Z.brush ? 'Brush' : 'Game today'; press('dark', !!Z.X.dark); $('season').textContent = F.land.SEASONS[Z.seaTo % 4]; press('still', !!Z.still); }
  async function boot() {
    const b = atob($('tape').textContent.trim()), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); const takes = F.tape.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const gpu = await F.gpu.open(size()); gpu.dev.lost.then((i) => fail('the GPU was lost (' + i.message + ')')); gpu.dev.addEventListener('uncapturederror', (e) => fail(e.error)); Z = await F.lab.make(gpu, takes); FBF.brushZ = Z;
    for (let i = 0; i < 5; i++) $('t' + i).onclick = () => { if (i === 0) Z.C.yaw = Math.max(-1.75, Math.min(1.75, Z.C.yaw)); F.lab.pick(Z, i); marks(); }; $('hold').onclick = () => { Z.pause = !Z.pause; marks(); }; $('brush').onclick = () => { Z.brush = !Z.brush; Z.X.jump = 1; marks(); }; $('dark').onclick = () => { Z.X.dark = Z.X.dark ? 0 : 1; document.documentElement.toggleAttribute('data-dark', !!Z.X.dark); marks(); };
    $('still').onclick = () => { Z.still = !Z.still; marks(); };
    $('season').onclick = () => { Z.seaTo = Math.floor(Z.seaTo + 1); marks(); };
    $('home').onclick = () => { Z.C.yaw = 0; Z.C.pit = 0; Z.C.zoom = 1; }; $('time').oninput = () => { Z.speed = +$('time').value / 100; $('timeOut').textContent = $('time').value + '%'; }; $('measure').onclick = measure; $('shut').onclick = () => { $('sheet').hidden = true; };
    $('copy').onclick = async () => { const t = $('sheet').querySelector('textarea'); try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand('copy'); } $('copy').textContent = 'Copied'; setTimeout(() => { $('copy').textContent = 'Copy my numbers'; }, 1500); };
    fingers(); marks(); $('foot').hidden = false; say(''); last = performance.now(); requestAnimationFrame(loop);
  }
  boot().catch(fail);
})();
