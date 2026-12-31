// Open the GPU: an adapter, one device for the particle engine and the renderer, and the canvas. No fallback (spec 14.7).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.gpu = (function () {
  'use strict';
  const STAYS = 20000; // ms for which the status line shows a GPU error after the newest one. It covers a part of the picture, and up to build 337 it stayed until the page was loaded again, also for a fault of one picture (Claude's number)
  async function open(canvas, copy) { // copy: the test hook may read a drawn frame back (tests only)
    if (!navigator.gpu) throw new Error('This browser has no WebGPU' + (window.isSecureContext ? '.' : ': the page is not a secure context.'));
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) throw new Error('WebGPU gave no adapter.');
    const features = adapter.features.has('timestamp-query') ? ['timestamp-query'] : [];
    const dev = await adapter.requestDevice({ requiredFeatures: features }); // the default limits: a step's kernel binds 8 storage buffers at most, the renderer 5
    const out = { err: '', n: 0, at: -1e9, say: '' }; dev.addEventListener('uncapturederror', function (e) { const m = String(e.error && e.error.message || e.error).slice(0, 300), t = performance.now(); out.n++; if (!out.err) out.err = m; if (t - out.at > STAYS) out.say = m; out.at = t; }); // build 254: the first GPU error, for the reports. Build 338: how many there were, when the newest one came, and the first one of its row (say), for the status line (proc/main.js's health)
    const ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device: dev, format: fmt, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_DST | (copy ? GPUTextureUsage.COPY_SRC : 0) }); // COPY_DST (build 198): the bird camera's window lands on the screen as a copy of its own picture
    const info = adapter.info || {};
    return Object.assign(out, { adapter: adapter, dev: dev, ctx: ctx, fmt: fmt, ts: features.length > 0, name: [info.vendor, info.architecture, info.description].filter(Boolean).join(' ') || 'unknown GPU' });
  }
  function calm(dev) { // build 399: the game stands ready behind the dart (proc/main.js's stand), and the dart must not feel it. So this device makes no pipeline until it is told how many it may make at a time: the function that comes back tells it. Infinity ends the calm, and what waits goes at once
    const wait = [], make = {}, names = ['createComputePipelineAsync', 'createRenderPipelineAsync']; let most = 0, busy = 0;
    const next = () => { while (wait.length && busy < most) { const w = wait.shift(), end = (f) => (r) => { busy--; next(); f(r); }; busy++; make[w.k].call(dev, w.d).then(end(w.ok), end(w.no)); } };
    for (const k of names) { make[k] = dev[k]; dev[k] = (d) => new Promise((ok, no) => { wait.push({ k: k, d: d, ok: ok, no: no }); next(); }); }
    return (n) => { most = n; if (n === Infinity) for (const k of names) dev[k] = make[k].bind(dev); next(); };
  }
  return { open: open, calm: calm, STAYS: STAYS };
})();
