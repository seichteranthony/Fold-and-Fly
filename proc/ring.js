// The summaries on the CPU, by step: the GPU's answers land here, and the logic reads the summary of step s - lag.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.ring = (function () {
  'use strict';
  const L = FBF.LAYOUT;
  function make() { const f = new Float32Array(L.ring * L.sum), R = { f: f, u: new Uint32Array(f.buffer), step: new Int32Array(L.ring), newest: -1 }; R.step.fill(-1); return R; } // u: the same words as u32 (the contacts and the flags)
  function put(R, s, dv, off) { const o = (s % L.ring) * L.sum; for (let i = 0; i < L.sum; i++) R.f[o + i] = dv.getFloat32(off + i * 4, true); R.step[s % L.ring] = s; if (s > R.newest) R.newest = s; } // from a DataView of the GPU's answer
  function putF(R, s, src, off) { const o = (s % L.ring) * L.sum; for (let i = 0; i < L.sum; i++) R.f[o + i] = src[off + i]; R.step[s % L.ring] = s; if (s > R.newest) R.newest = s; } // from a Float32Array (a snapshot)
  function has(R, s) { return R.step[s % L.ring] === s; }
  function at(R, s) { return (s % L.ring) * L.sum; } // where step s's summary sits in R.f
  function clear(R) { R.step.fill(-1); R.newest = -1; }
  return { make: make, put: put, putF: putF, has: has, at: at, clear: clear };
})();
