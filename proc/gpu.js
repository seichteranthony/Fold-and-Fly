// Open the GPU: an adapter, one device for the particle engine and the renderer, and the canvas. No fallback (spec 14.7).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.gpu = (function () {
  'use strict';
  async function open(canvas, copy) { // copy: the test hook may read a drawn frame back (tests only)
    if (!navigator.gpu) throw new Error('This browser has no WebGPU' + (window.isSecureContext ? '.' : ': the page is not a secure context.'));
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) throw new Error('WebGPU gave no adapter.');
    const features = adapter.features.has('timestamp-query') ? ['timestamp-query'] : [];
    const dev = await adapter.requestDevice({ requiredFeatures: features }); // the default limits: a step's kernel binds 8 storage buffers at most, the renderer 5
    const ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device: dev, format: fmt, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_DST | (copy ? GPUTextureUsage.COPY_SRC : 0) }); // COPY_DST (build 198): the bird camera's window lands on the screen as a copy of its own picture
    const info = adapter.info || {};
    return { adapter: adapter, dev: dev, ctx: ctx, fmt: fmt, ts: features.length > 0, name: [info.vendor, info.architecture, info.description].filter(Boolean).join(' ') || 'unknown GPU' };
  }
  return { open: open };
})();
