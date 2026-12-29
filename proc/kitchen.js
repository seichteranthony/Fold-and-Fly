// Remy's kitchen and his show (spec 11.4). Tony, 2026-12-24: "He's back there with a cooking show on half the time. It's the camera view his portrait look sees inside his spot back of the cabin area under the wing."
// - The kitchen stands on the cabin's floor under the wing, at its left wall. Chris rests at the right one (proc/crew.js's rest). With no cabin Remy cooks on top of the wing (proc/board.js's seats)
// - The show is on for KT.on seconds and off for KT.off: half the time. On the air he stirs, waves and smiles. Off the air he sits on an upturned cap and looks at the pot (his card)
// - The camera is pinned to the plane in front of him, so the kitchen stands still in the small viewport while the plane turns. proc/talk.js takes its eye from view, when he speaks and when a double tap picks him
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.kitchen = (function () {
  'use strict';
  const KT = { on: 60, off: 60, wall: 0.0125, eye: [0.001, 0.092, 0.027], aim: [0.0045, 0.004, 0.0225], spot: [0.12, 0.04] }; // on, off: s of the show and of the quiet after it. wall: how far he stands from the wall (m). eye, aim: the camera's place, and the place in its picture's middle, from his feet (to his right, ahead and up; m). spot: where his mouth stands in that picture (-1 to 1, from its middle). Claude's numbers, but for the half
  const DOWN = -0.03, Y = [-0.04, 0.03]; // his floor is a joint of the cabin's under this height, between these places along the plane (m)
  function place(W, Sx) { // his place in the cabin, on a whole stick of its floor at the left wall: { j, p }, or null
    const St = W.St, P = St.pos; let k = -1, m = Infinity; for (let i = 0; i < St.nS; i++) { if (St.part[i] !== 'crew' || (Sx.mrk[i] & 100) !== 0) continue; const a = St.lnk[i * 4], b = St.lnk[i * 4 + 1]; if (!Sx.on[a] || !Sx.on[b] || P[a * 4 + 2] > DOWN || P[b * 4 + 2] > DOWN || Math.abs(P[a * 4] - P[b * 4]) > 1e-4 || Math.min(P[a * 4 + 1], P[b * 4 + 1]) < Y[0] || Math.max(P[a * 4 + 1], P[b * 4 + 1]) > Y[1]) continue; if (P[a * 4] < m) { m = P[a * 4]; k = i; } }
    if (k < 0) return null; const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; return { j: a, p: [m + KT.wall, 0.5 * (P[a * 4 + 1] + P[b * 4 + 1]) - 0.003, 0.5 * (P[a * 4 + 2] + P[b * 4 + 2]) + 0.0006] };
  }
  const cook = (B) => { const M = B.list[FBF.board.ORDER.indexOf('remy')]; return M.on && M.j >= 0 && !M.out ? M : null; }; // (out: he cooks at the campfire, proc/camp.js)
  const airs = (M) => !M.hop && M.clock % (KT.on + KT.off) < KT.on; // is the show on
  function pose(M, Q) { Q.act = M.hop ? 'pose' : airs(M) ? 'cook' : 'sit'; Q.open = FBF.talk && FBF.talk.S.id === 'remy' ? FBF.talk.open() : 0; }
  const U = [0, 0, 1], q3 = [0, 0, 0];
  function view(W, o) { // the camera: its place (o.eye), what stands in its middle (o.mid) and its up (o.top), in the world. False while he is not there
    const M = W && W.on ? cook(W.board) : null; if (!M) return false; const put = (d, out) => { const f = M.f; q3[0] = M.p[0] + d[0] * f[1] + d[1] * f[0]; q3[1] = M.p[1] - d[0] * f[0] + d[1] * f[1]; q3[2] = M.p[2] + d[2]; FBF.crew.world(W, q3, 0, U, out); }; // d: to his right, ahead, up
    put(KT.eye, o.eye); put(KT.aim, o.mid); FBF.crew.rot(W.turn, 1, 0, 0, 1, o.top); return true;
  }
  return { KT: KT, place: place, cook: cook, airs: airs, pose: pose, view: view };
})();
