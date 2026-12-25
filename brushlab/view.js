// The brush lab's camera: the game's following cam (proc/nav.js: 5 degrees to the left of straight behind, 22.5 degrees down, a lens of 55 degrees, the plane 5% clear of the screen's sides), and for the crash the same
// lens beside the road. A finger turns it and two fingers bring it nearer. It holds no physics.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.view = (function () {
  'use strict';
  const D = Math.PI / 180, SIDE = 5 * D, DOWN = 22.5 * D, FREE = 0.05, FOV = 55 * D, V = new Float32Array(16), P = new Float32Array(16), e = new Float64Array(8);
  const HIGH = { down: 21 * D, back: 2.5, lift: 0.225 }; // the high flight's view (Claude's numbers): 21 degrees over the plane, 2.5 times as far off, the plane under the picture's middle, so the valley fills it
  function make() { return { yaw: 0, pit: 0, zoom: 1, th: NaN, at: [0, 0, 0], vp: new Float32Array(16), eye: e, on: false }; } // yaw, pit (rad) and zoom: the finger's; th: the heading that the view stands behind, eased
  function fit(St, T, aspect) { // the distance at which the whole plane shows (proc/nav.js's stand)
    const h = Math.tan(FOV / 2) * aspect * (1 - 2 * FREE), cs = Math.cos(SIDE), ss = Math.sin(SIDE), cd = Math.cos(DOWN), sd = Math.sin(DOWN), c = [0, 0, 0]; let aR = -1e9, aL = -1e9; for (const i of T.idx) for (let k = 0; k < 3; k++) c[k] += St.pos[i * 4 + k] / T.idx.length;
    for (const i of T.idx) { const px = St.pos[i * 4] - c[0], py = St.pos[i * 4 + 1] - c[1], pz = St.pos[i * 4 + 2] - c[2], x = px * cs - py * ss, z = cd * (px * ss + py * cs) - sd * pz; aR = Math.max(aR, x / h - z); aL = Math.max(aL, -x / h - z); } return 0.5 * (aR + aL);
  }
  function frame(C, St, T, E, aspect, dt, W) { // the view for this frame: over dt s of game time
    const crash = T.kind === 'crash', high = T.kind === 'high', S = T.kind === 'mend' ? T.see : null; let want = high ? T.look : crash ? T.az0 === undefined ? (T.az0 = Math.atan2(T.v[0], T.v[1])) : T.az0 : S ? 0 : Math.atan2(E.vel[0], E.vel[1]); if (!(C.th === C.th) || C.take !== T) { C.th = want; C.take = T; C.d = fit(St, T, aspect); C.asp = aspect; for (let k = 0; k < 3; k++) C.at[k] = E.mid[k]; } if (C.asp !== aspect) { C.d = fit(St, T, aspect); C.asp = aspect; }
    if (S) { const w = T.near, u = 1.5 * Math.PI - S[5], v = T.th + SIDE - 0.45, turn = v - u - 2 * Math.PI * Math.round((v - u) / (2 * Math.PI)), far = Math.max(1.28 * S[4] / (Math.tan(FOV / 2) * aspect), 0.80 * S[3] / Math.tan(FOV / 2)); if (!T.fit || C.asp2 !== aspect) { T.fit = fit(St, T, aspect); C.asp2 = aspect; } // the crane's view (proc/rig.js's scene) holds the plane and the whole crane. Then the eye comes back to the plane
      for (let i = 0; i < 3; i++) C.at[i] = (i < 2 ? S[1 + i] : T.foot + 0.42 * S[3]) * (1 - w) + w * E.mid[i]; C.d = far * Math.pow(T.fit / far, w); want = u + w * turn; C.th = want; }
    const k = high || S ? 1 : 1 - Math.exp(-3 * dt), f = 1 - Math.exp(-40 * dt); C.th += (want - C.th) * k; for (let i = 0; i < 3; i++) if (!S) C.at[i] += (E.mid[i] - C.at[i]) * f;
    const az = C.th + (high || S ? 0 : SIDE) + (crash ? 0.95 : 0) + C.yaw, el = Math.max(high ? -0.3 : -0.05, Math.min(1.5, (high ? HIGH.down : DOWN * (crash ? 0.8 : 1)) + C.pit)), d = C.d * C.zoom * (high ? HIGH.back : 1), ce = Math.cos(el); e[0] = C.at[0] - d * ce * Math.sin(az); e[1] = C.at[1] - d * ce * Math.cos(az); e[2] = C.at[2] + d * Math.sin(el); e[3] = C.at[0]; e[4] = C.at[1]; e[5] = C.at[2] + (high ? HIGH.lift : crash ? 0 : -0.05) * d; e[6] = FOV; e[7] = aspect;
    if (W && !high) e[2] = Math.max(e[2], FBF.world.heightAt(W, e[0], e[1]) + 0.15); FBF.nav.lookAt(V, e); FBF.nav.perspective(P, e, high ? 0.25 : 0.05, 5000); C.view = V; FBF.nav.mul(C.vp, P, V); return C.vp;
  }
  return { HIGH: HIGH, make: make, frame: frame, fit: fit };
})();
