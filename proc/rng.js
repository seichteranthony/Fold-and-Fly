// The random source. Its whole state is one 32-bit word in a typed array, so a save copies it and a load resumes it exactly.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.rng = (function () {
  'use strict';
  function make(seed) { const s = new Uint32Array(1); s[0] = seed >>> 0; return s; }
  function next(s) { s[0] = (s[0] + 0x6D2B79F5) >>> 0; let t = s[0]; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } // mulberry32: a number in [0, 1)
  return { make: make, next: next };
})();
