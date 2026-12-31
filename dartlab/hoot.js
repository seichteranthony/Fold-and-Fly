// The page's sounds. An owl far off in the wood: Tony, 2026-12-30: "a spooky owl hoot hoots as the gear and props fall."
// A great horned owl's call is five low notes, near 330 Hz, each a soft swell with a breath in it: a short one, two quick ones, then two long ones. The wood gives it back late and dull.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.hoot = (function () {
  'use strict';
  let C = null, out = null, all = null, game = null; const NOTES = [[0, 0.32, 1], [0.52, 0.13, 0.7], [0.70, 0.20, 0.85], [1.18, 0.42, 1], [1.86, 0.50, 0.92]]; // each note's start and length (s), and how loud it is
  function through(to) { game = to; } // build 408: in the game these sounds go out with the game's own, by its switch and its volume (proc/paper.js's noise)
  function wake() { // a browser lets a page make sound once a finger has touched it
    if (game) { game.wake(); if (C || !(C = game.ctx())) return; } else { const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return; if (C) { if (C.state === 'suspended') C.resume(); return; } C = new K(); } all = C.createGain(); all.connect(C.destination); const n = Math.floor(2.6 * C.sampleRate), I = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = I.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / C.sampleRate; l += (Math.random() * 2 - 1 - l) * 0.16; d[i] = t < 0.09 ? 0 : l * Math.exp(-2.4 * t) * (0.5 + 0.5 * Math.min(1, t / 0.4)); } }
    const wood = C.createConvolver(), wet = C.createGain(), dry = C.createGain(), lp = C.createBiquadFilter(), far = C.createGain(); wood.buffer = I; lp.type = 'lowpass'; lp.frequency.value = 900; wet.gain.value = 0.9; dry.gain.value = 0.5; far.gain.value = 0.55; out = C.createGain(); out.connect(lp); lp.connect(dry); lp.connect(wood); wood.connect(wet); dry.connect(far); wet.connect(far); far.connect(all);
  }
  const plays = () => { if (!C || C.state !== 'running') return false; if (game) all.gain.value = game.vol(); return true; };
  function call(pitch, side, loud) { // one call: how high (1 as it is), from which side (-1 left to 1 right), how loud
    if (!plays()) return; const t0 = C.currentTime + 0.03, pan = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); if (pan.pan) pan.pan.value = side; pan.connect(out); for (const [s, l, a] of NOTES) { const t = t0 + s, o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), g2 = C.createGain(), f = 330 * pitch; o.type = o2.type = 'sine'; for (const [x, m] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(0.90 * f * m, t); x.frequency.linearRampToValueAtTime(f * m, t + 0.35 * l); x.frequency.linearRampToValueAtTime(0.93 * f * m, t + l + 0.08); } g2.gain.value = 0.10; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 * a * loud, t + 0.3 * l + 0.03); g.gain.setTargetAtTime(0, t + 0.72 * l, 0.05); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(pan); o.start(t); o2.start(t); o.stop(t + l + 0.5); o2.stop(t + l + 0.5); }
  }
  function tick(pitch) { // a match lands on the others: a short knock on dry wood
    if (!plays()) return; const t = C.currentTime + 0.01, g = C.createGain(); g.connect(all); g.gain.setValueAtTime(0.10, t); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.06); for (const f of [1850, 2930]) { const o = C.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * pitch, t); o.frequency.exponentialRampToValueAtTime(0.7 * f * pitch, t + 0.05); o.connect(g); o.start(t); o.stop(t + 0.07); }
  }
  let air = null;
  function blow(s, loud) { // the wind for s seconds: noise through a band that opens as it comes and closes as it goes
    if (!plays()) return; if (!air) { const n = 2 * C.sampleRate; air = C.createBuffer(1, n, C.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } const t = C.currentTime, b = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); b.buffer = air; b.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(220, t); f.frequency.linearRampToValueAtTime(220 + 480 * loud, t + 0.45 * s); f.frequency.linearRampToValueAtTime(240, t + s); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22 * loud, t + 0.4 * s); g.gain.linearRampToValueAtTime(0, t + s); b.connect(f); f.connect(g); g.connect(all); b.start(t); b.stop(t + s + 0.05);
  }
  return { wake: wake, through: through, call: call, tick: tick, blow: blow };
})();
