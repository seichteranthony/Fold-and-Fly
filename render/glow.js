// The plane's skeleton in the light of a flame behind its paper (spec 5.1). Tony, 2026-12-29, 18:29: "A basic skeleton of the wing should cast through with the glow from the flickering light below."
// The page has one light of a fire (render/render.js's R.fire: the campfire's, a lantern's under the wing), and at night the paper takes its color (render/draw.wgsl's lit). Here the sticks between that flame and the paper cast their shadows on it, where the eye is on the other side (render/glow.wgsl).
// It is a picture alone: a small extra pass before the brush's own, at night and while a flame burns. Without one it costs nothing but one look at a number.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.glow = (function () {
  'use strict';
  const GL = { size: 1024, wide: 1.15, reach: 1.6, flame: 0.005, sway: 0.0022 }; // Claude's numbers. size: the picture's texels each way; wide: how far round it sees (the tangent of half the angle: 98 degrees to each side); reach: how far off a stick can still cast (m); flame: its half width (m), which makes the shadow of a stick that stands off the paper soft; sway: how far the flame leans in its flicker (m)
  const UP = [0, 0, 1];
  async function create(dev, mod) { // the pass, its picture and its numbers, for one brush
    const T = GPUTextureUsage, mk = (format, u) => dev.createTexture({ size: [GL.size, GL.size], format: format, usage: T.RENDER_ATTACHMENT | u }), G = { tex: mk('r16float', T.TEXTURE_BINDING), deep: mk('depth16unorm', 0), u: dev.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), sam: dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }), f: new Float32Array(16), on: true, pipe: null, desc: null };
    G.view = G.tex.createView(); G.pipe = await dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: mod, entryPoint: 'vsGl' }, fragment: { module: mod, entryPoint: 'fsGl', targets: [{ format: 'r16float' }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth16unorm', depthWriteEnabled: true, depthCompare: 'greater' } }); G.desc = { colorAttachments: [{ view: G.view, clearValue: { r: 9, g: 9, b: 9, a: 9 }, loadOp: 'clear', storeOp: 'store' }], depthStencilAttachment: { view: G.deep.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'discard' } }; /* (the stick next to the paper stays) */ return G; }
  const binds = (G) => [[75, G.u], [76, G.view], [77, G.sam]]; // what a painter of the plane's paper takes besides its own (render/brush.js, render/small.js)
  function frame(f, at, mid, top, t) { // the numbers of a picture (render/glow.wgsl's Flame): the flame at the place at (m), the plane's middle mid, its way up top, the clock t (s). It looks square to the plane's wings, from the flame's side
    const s = top[0] * (mid[0] - at[0]) + top[1] * (mid[1] - at[1]) + top[2] * (mid[2] - at[2]) < 0 ? -1 : 1, z = [s * top[0], s * top[1], s * top[2]], up = Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]], n = Math.hypot(...x); for (let i = 0; i < 3; i++) x[i] /= n;
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], w = [Math.sin(9.7 * t) + 0.6 * Math.sin(23.1 * t + 1), Math.sin(11.3 * t + 2) + 0.6 * Math.sin(19.7 * t), 0.7 * Math.sin(13.9 * t + 4)];
    for (let i = 0; i < 3; i++) { f[i] = at[i] + 0.6 * GL.sway * w[i]; f[4 + i] = x[i]; f[8 + i] = y[i]; f[12 + i] = z[i]; } f[3] = 1; f[7] = 1 / GL.wide; f[11] = GL.flame; f[15] = 1 / GL.size; return f; }
  function pass(G, X, enc, all, top) { // before the brush's own pass, once its kernels have the sticks' ends. X: the brush, all: it and the drawing beside it, top: the plane's way up
    const R = X.R, Fr = R.fire, on = !!Fr && Fr[3] > 0 && FBF.render.nightOf(R) > 0; if (!on) { if (G.on) { G.on = false; G.f[3] = 0; R.dev.queue.writeBuffer(G.u, 0, G.f); } return; } G.on = true; R.dev.queue.writeBuffer(G.u, 0, frame(G.f, Fr, R.shade.at, top || UP, Fr[4]));
    const p = enc.beginRenderPass(G.desc); p.setPipeline(G.pipe); for (const Y of all) { p.setBindGroup(0, Y.g.glow); p.draw(24, Y.n1); } p.end(); }
  const drop = (G) => { G.tex.destroy(); G.deep.destroy(); G.u.destroy(); };
  return { GL: GL, create: create, binds: binds, frame: frame, pass: pass, drop: drop };
})();
