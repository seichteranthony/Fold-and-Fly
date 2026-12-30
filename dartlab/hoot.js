// The page's one sound: an owl far off in the wood. Tony, 2026-12-30: "a spooky owl hoot hoots as the gear and props fall."
// A great horned owl's call is five low notes, near 330 Hz, each a soft swell with a breath in it: a short one, two quick ones, then two long ones. The wood gives it back late and dull.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.hoot = (function () {
  'use strict';
  let C = null, out = null; const NOTES = [[0, 0.32, 1], [0.52, 0.13, 0.7], [0.70, 0.20, 0.85], [1.18, 0.42, 1], [1.86, 0.50, 0.92]]; // each note's start and length (s), and how loud it is
  function wake() { // a browser lets a page make sound once a finger has touched it
    const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return; if (C) { if (C.state === 'suspended') C.resume(); return; } C = new K(); const n = Math.floor(2.6 * C.sampleRate), I = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = I.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / C.sampleRate; l += (Math.random() * 2 - 1 - l) * 0.16; d[i] = t < 0.09 ? 0 : l * Math.exp(-2.4 * t) * (0.5 + 0.5 * Math.min(1, t / 0.4)); } }
    const wood = C.createConvolver(), wet = C.createGain(), dry = C.createGain(), lp = C.createBiquadFilter(), all = C.createGain(); wood.buffer = I; lp.type = 'lowpass'; lp.frequency.value = 900; wet.gain.value = 0.9; dry.gain.value = 0.5; all.gain.value = 0.55; out = C.createGain(); out.connect(lp); lp.connect(dry); lp.connect(wood); wood.connect(wet); dry.connect(all); wet.connect(all); all.connect(C.destination);
  }
  function call(pitch, side, loud) { // one call: how high (1 as it is), from which side (-1 left to 1 right), how loud
    if (!C || C.state !== 'running') return; const t0 = C.currentTime + 0.03, pan = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); if (pan.pan) pan.pan.value = side; pan.connect(out); for (const [s, l, a] of NOTES) { const t = t0 + s, o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), g2 = C.createGain(), f = 330 * pitch; o.type = o2.type = 'sine'; for (const [x, m] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(0.90 * f * m, t); x.frequency.linearRampToValueAtTime(f * m, t + 0.35 * l); x.frequency.linearRampToValueAtTime(0.93 * f * m, t + l + 0.08); } g2.gain.value = 0.10; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 * a * loud, t + 0.3 * l + 0.03); g.gain.setTargetAtTime(0, t + 0.72 * l, 0.05); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(pan); o.start(t); o2.start(t); o.stop(t + l + 0.5); o2.stop(t + l + 0.5); }
  }
  return { wake: wake, call: call };
})();
