// The bird camera's window (build 198; Tony, 2026-12-18: "We want that second view window from 94 too", and "We should do it now, so that it's in for performance metrics").
// Build 94's window (Tony, build 67): a small window at the top right, under the buttons, that follows the bird the pilot should know about, from behind it and a little above. With no bird it
// orbits the plane slowly, and it eases between the two. A long press on it changes its zoom (a tap, up to build 214). Its frame flashes a warning while the bird shows a tell, and a tail on its edge points the bird's way.
// The new code has no birds yet (spec 11), so the window orbits the plane. The bird's parts (the follow, the flash, the tail) come with the birds.
// Build 214 (Tony, 2026-12-23, 21:34): the window is a third larger (160 by 120 px, shell.html's #pip) and stands hard in the top right corner. Build 215 (22:46 and 22:49): Options, the speed build and the super wind stand in a row under it. A tap on a pickup's marker that floats over it takes the pickup, a long press changes its zoom, and a double tap goes from the plane to the characters and back.
// This module is the window's camera. render/render.js draws it (window), and proc/main.js gives it the screen's place of the page's #pip frame and its taps
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pip = (function () {
  'use strict';
  const NAMES = ['The plane', 'Charlotte', 'The gunner', 'Chris', 'Remy']; // build 215: whom the window can look at. The other characters join as they are drawn
  const COOK = 4; // Remy's place among them
  const PIP = { bird: 1.9, char: 0.35, glide: 0.25, zoom: [1, 0.6, 1.7], spin: 0.25, reach: 2.2, rise: 0.45, ease: 0.6, fov: 55 * Math.PI / 180, near: 0.02, far: 400, over: 0.05 }; // build 94's numbers: its zooms,
  // the orbit's rate (rad/s of real time), its reach (the plane's spans times the zoom) and its rise (a share of the reach), the ease's time (s), the lens (top to bottom), and the eye's least height over the floor (m)
  const S = { who: 0, rel: new Float64Array(3), zoom: 0, th: 0, on: 0, span: 1, sp: new Float64Array(2), St: null, Sx: null, ver: -1, off: new Float64Array(6), bird: 0, bat: new Float64Array(3), bfw: new Float64Array(3), bsp: 1 }, tgt = new Float64Array(6), e = new Float64Array(8), V = new Float32Array(16), Pm = new Float32Array(16), vp = new Float32Array(16); // off: the eye's place and its aim about the plane, eased
  function plane(St, Sx) { S.St = St; S.Sx = Sx || null; S.ver = -1; S.on = 0; span(); } // the plane, and the plane as it stands (proc/stands.js's Sx, or none for the whole design)
  function span() { // the span of the plane as it stands (m), as build 94 framed its plane: again whenever the plane as it stands changes
    const St = S.St, Sx = S.Sx; if (!St || (Sx && S.ver === Sx.ver) || (!Sx && S.ver === 0)) return S.span;
    const cx = Sx ? Sx.c[0] : 0; let m = 0; for (let i = 0; i < St.n; i++) if (!Sx || Sx.on[i]) m = Math.max(m, Math.abs(St.pos[i * 4] - cx));
    S.span = Math.max(2 * m, 0.05); S.ver = Sx ? Sx.ver : 0; return S.span;
  }
  function zoom() { S.zoom = (S.zoom + 1) % PIP.zoom.length; } // a long press on the window: its next zoom (build 215; Tony, 2026-12-23, 22:49: "Long press on it to change zoom. Double tap to focus characters.")
  function focus(cook) { S.who = (S.who + 1) % NAMES.length; if (S.who === COOK && !cook) S.who = 0; return NAMES[S.who]; } // a double tap: the next one that it looks at: the plane, or a character. cook: is Remy aboard (proc/kitchen.js). Then the last one is the camera of his show
  function reset() { S.on = 0; } // the eye starts at its place, with no ease (a new flight, or the window shows again)
  function bird(on, at, fw, span) { S.bird = on ? 1 : 0; if (on) { for (let c = 0; c < 3; c++) { S.bat[c] = at[c]; S.bfw[c] = fw[c]; } S.bsp = span; } } // build 237: the bird that the pilot should know about (proc/birdview.js): its place, its way and its span (m), or none
  function frame(at, dt, floor, aspect, rel) { // the window's view for this frame. rel (build 215): the way from the plane's middle to the character that it looks at (m), or null for the plane. The eye glides from the one to the other. at: the plane's middle as the main view frames it (proc/nav.js's at), dt: real s since the frame before, floor: the drawn floor's height
    // under the plane (m), aspect: the window's width over its height. With no bird: a slow orbit round the plane, looking at it. Only the eye's place about the plane eases, so it never trails behind
    const B = S.bird, g = S.on ? 1 - Math.exp(-dt / PIP.glide) : 1; for (let c = 0; c < 3; c++) S.rel[c] += ((B ? S.bat[c] - at[c] : rel ? rel[c] : 0) - S.rel[c]) * g; // (she walks fast: the view glides after her in the plane's own frame, so it keeps up with the flight)
    if (S.on) FBF.rig.fade(S.sp, 0, span(), dt); else { S.sp[0] = span(); S.sp[1] = 0; } // build 241 (Tony: "View frame should have a 60s fade when disturbed inward, but only 1s when spreading outward."): the span that the window frames, on the main view's own rule
    const d = (rel ? PIP.char : PIP.reach * S.sp[0]) * PIP.zoom[S.zoom]; S.th = (S.th + PIP.spin * dt) % (2 * Math.PI);
    tgt[0] = d * Math.cos(S.th); tgt[1] = d * Math.sin(S.th); tgt[2] = PIP.rise * d; tgt[3] = 0; tgt[4] = 0; tgt[5] = 0; if (B) { const q = PIP.bird * S.bsp * PIP.zoom[S.zoom]; tgt[0] = -q * S.bfw[0]; tgt[1] = -q * S.bfw[1]; tgt[2] = 0.42 * q; } // from behind the bird and a little above it (build 94, Tony at build 67)
    const k = S.on ? 1 - Math.exp(-dt / PIP.ease) : 1; for (let c = 0; c < 6; c++) S.off[c] += (tgt[c] - S.off[c]) * k; S.on = 1;
    e[0] = at[0] + S.rel[0] + S.off[0]; e[1] = at[1] + S.rel[1] + S.off[1]; e[2] = Math.max(at[2] + S.rel[2] + S.off[2], floor + PIP.over); e[3] = at[0] + S.rel[0] + S.off[3]; e[4] = at[1] + S.rel[1] + S.off[4]; e[5] = at[2] + S.rel[2] + S.off[5]; e[6] = PIP.fov; e[7] = aspect;
    if (FBF.talk) FBF.talk.pin(S.who === COOK && !B ? 'remy' : ''); const face = !!FBF.talk && FBF.talk.eye(e, at, floor, dt); // who speaks: the eye glides to that face, and back (proc/talk.js). With Remy picked it stays at his show's camera, until a bird comes that the pilot should know about
    FBF.nav.lookAt(V, e, face ? FBF.talk.top : null); FBF.nav.perspective(Pm, e, face ? FBF.talk.NEAR : PIP.near, PIP.far); FBF.nav.mul(vp, Pm, V);
    return vp;
  }
  return { PIP: PIP, S: S, NAMES: NAMES, COOK: COOK, plane: plane, zoom: zoom, focus: focus, reset: reset, frame: frame, bird: bird, eye: e, vp: vp };
})();
