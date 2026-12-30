// The squares' count words (proc/loot.js) of a plane that wears feathers on a share of its squares, as the spider dresses it: the wing and the tail from their tips in, the body last (build 341). For the labs' WORN=0.5
//   worn(F, St, mrk, share, mat) : mrk the plane's marks, mat the feathers' material (proc/loot.js's MAT; none: the best kind's)
'use strict';
module.exports = function (F, St, mrk, share, mat) {
  const L = F.grown.lift(St), l = [], v = new Uint32Array(St.nQ), far = (s) => Math.round(1e4 * Math.abs(L.x[s]));
  for (let s = 0; s < St.nQ; s++) if (mrk[St.nS + s] === 0) l.push(s);
  l.sort((a, b) => (L.w[b] > 0) - (L.w[a] > 0) || far(b) - far(a) || L.y[b] - L.y[a] || a - b);
  for (let i = 0; i < Math.round(share * l.length); i++) v[l[i]] = ((mat || F.loot.MAT[F.loot.ORDER[F.loot.ORDER.length - 1]]) << 12) >>> 0;
  return v;
};
