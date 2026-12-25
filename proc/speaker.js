// The sound's way out (build 226): it runs proc/sound.js on the browser's own sound thread (an AudioWorklet), so a slow frame of the page never cuts the sound, and the sound never takes time from a frame.
// The game (proc/hear.js) and the sound lab (soundlab/page.js) both play through it. The thread gets the generator's own text from the page's script, so there is one generator.
// It measures what the sound costs: the CPU time of the thread for 1/60 s of sound, against the perf spec's 0.5 ms (docs/Airship_Perf_Spec_v1_0.md, 2). A sound thread has no fine clock in most
// browsers: it gives whole milliseconds, right only as a mean over some seconds.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.speaker = (function () {
  'use strict';
  const RATE = 32000, LINE = 0.5, MARK = '\n// ---- file: proc/sound.js\n'; // RATE: samples a second. What an ear hears of these sounds ends under 16 kHz, and 48000 would cost half as much again. LINE: ms of a 16.7 ms frame
  const TAKE = `function warm(S, m) { const D = FBF.sound, W = D.make(S.sr, 1), l = new Float32Array(128), r = new Float32Array(128); D.set(W, m.P); D.read(W, m.a); D.clock(W, -0.02, 1, true); D.events(W, m.warm); for (let i = 0; i < 200; i++) D.render(W, l, r, 128); }
function take(S, m) { const D = FBF.sound; if (m.warm) { warm(S, m); return; } if (m.P) D.set(S, m.P); const a = m.a || m; if (a[2] === 1) D.hush(S); if (m.ev) D.events(S, m.ev); D.read(S, a); }`; // warm: some seconds of a crash that nobody hears, so the browser has its fast code ready before the first hit
  const THREAD = `const now = globalThis.performance && performance.now ? () => performance.now() : () => Date.now();
registerProcessor('sound', class extends AudioWorkletProcessor { constructor() { super(); this.S = FBF.sound.make(sampleRate); this.a = 0; this.n = 0; this.w = 0; this.fine = !!(globalThis.performance && performance.now); this.port.onmessage = (e) => take(this.S, e.data); }
  process(i, o) { const L = o[0][0], R = o[0][1] || L, t = now(); FBF.sound.render(this.S, L, R, L.length); const d = now() - t; this.a += d; if (d > this.w) this.w = d; this.n += L.length; if (this.n >= sampleRate / 4) { this.port.postMessage([this.a, this.n / sampleRate, this.w, this.fine, this.S.peak]); this.a = 0; this.n = 0; this.w = 0; } return true; } });`;
  function make() { return { ctx: null, node: null, post: null, how: '', why: '', plays: false, a: new Float64Array(FBF.sound.WORDS), ms: -1, n: 0, peak: 0, hist: new Float32Array(125), hi: 0 }; } // ms: the sound's CPU time for 1/60 s, as a mean; hist: its last 30 s or so; how: the thread that it runs on
  function told(A, d) { const ms = d[0] / d[1] / 60, k = Math.max(d[3] ? 0.35 : 0.06, 1 / ++A.n); A.ms = A.ms < 0 ? ms : A.ms + k * (ms - A.ms); A.peak = d[4]; A.hist[A.hi++ % A.hist.length] = A.ms; }
  function text() { for (const s of document.scripts) if (s.textContent.startsWith(MARK)) return s.textContent; return ''; } // the generator's own text, from this page
  async function open(A, first) { // a touch or a key allows sound, so this runs in one. first: what the thread warms up on ({ warm, P, a }), or none
    if (A.ctx) { play(A, true); return; } const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) { A.why = 'this browser has no sound'; return; }
    try { A.ctx = new C({ latencyHint: 'interactive', sampleRate: RATE }); } catch (e) { A.ctx = new C(); } const ctx = A.ctx; A.plays = true; ctx.resume();
    try { const u = URL.createObjectURL(new Blob([text(), '\n', TAKE, '\n', THREAD], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(u); A.node = new AudioWorkletNode(ctx, 'sound', { numberOfInputs: 0, outputChannelCount: [2] }); A.node.port.onmessage = (e) => told(A, e.data); A.node.onprocessorerror = () => { A.how = ''; A.why = 'the sound thread stopped'; }; A.post = (m) => A.node.port.postMessage(m); A.how = 'its own thread'; }
    catch (e) { const S = FBF.sound.make(ctx.sampleRate), take = new Function('FBF', TAKE + '; return take;')(FBF), n = ctx.createScriptProcessor(1024, 0, 2); let a = 0, c = 0; n.onaudioprocess = (ev) => { const t = performance.now(); FBF.sound.render(S, ev.outputBuffer.getChannelData(0), ev.outputBuffer.getChannelData(1), 1024); a += performance.now() - t; c += 1024; if (c >= ctx.sampleRate / 4) { told(A, [a, c / ctx.sampleRate, 0, true, S.peak]); a = 0; c = 0; } }; A.node = n; A.post = (m) => take(S, m); A.how = 'the page\'s thread'; A.why = String(e && e.message || e); } // a page that may start no sound thread (an old browser) plays it on its own
    if (first) A.post(first); A.node.connect(ctx.destination);
  }
  function play(A, on) { if (!A.ctx || A.plays === on) return; A.plays = on; if (on) A.ctx.resume(); else A.ctx.suspend(); } // a sound that is off takes no CPU time
  function send(A, t, s, cut, q, ev, P) { if (!A.post) return; FBF.sound.pack(A.a, t, s, cut, q); A.post(ev || P ? { a: A.a, ev: ev || null, P: P || null } : A.a); } // a frame's state for the sound: the game time and its scale, cut (1: a new start), the state q; and what comes seldom, the breaks and the sliders
  return { make: make, open: open, play: play, send: send, LINE: LINE, RATE: RATE };
})();
