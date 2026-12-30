// The renderer: it draws from the particle engine's buffers on the same GPU device, so the joints never leave the GPU (Tony's call 1A).
// Build 147: the paper squares draw before the sticks (draw.wgsl's vsP), so the paper hides what is behind it. R.paper false draws the sticks alone (the Skeleton button).
// Build 148: the paper's own corners come from the particle engine's flaps (pap) and the rest places (rst).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.render = (function () {
  'use strict';
  function sides(St) { // each paper square's outside (proc/frame.js's outsides, St.side) against the cross product of its diagonals at rest, (c2 - c0) x (c3 - c1): 1 or -1. The shader turns the
    // cross product of the diagonals as they stand by it
    const o = new Float32Array(Math.max(1, St.nQ)), P = St.pos;
    for (let s = 0; s < St.nQ; s++) {
      const c0 = St.sq[s * 8] * 4, c1 = St.sq[s * 8 + 1] * 4, c2 = St.sq[s * 8 + 2] * 4, c3 = St.sq[s * 8 + 3] * 4;
      const ax = P[c2] - P[c0], ay = P[c2 + 1] - P[c0 + 1], az = P[c2 + 2] - P[c0 + 2], bx = P[c3] - P[c1], by = P[c3 + 1] - P[c1 + 1], bz = P[c3 + 2] - P[c1 + 2];
      o[s] = (ay * bz - az * by) * St.side[s * 3] + (az * bx - ax * bz) * St.side[s * 3 + 1] + (ax * by - ay * bx) * St.side[s * 3 + 2] >= 0 ? 1 : -1;
    }
    return o;
  }
  const DAY = { r: 0.95, g: 0.9, b: 0.84, a: 1 }, NIGHT = { r: 0.233, g: 0.154, b: 0.059, a: 1 }; // the sky behind the older drawing, and the same in dark mode (draw.wgsl's turnedBy)
  function create(gpu, E, base) { // base (build 179): a renderer whose shaders and pipelines this one shares, for a view of a test's own engine (the accept test's checks on the screen): it makes only
    // its own buffers and bind groups, and no record of what shows (shows takes no such view)
    const dev = gpu.dev, U = GPUBufferUsage;
    const R = { dev: dev, ctx: gpu.ctx, fmt: gpu.fmt, E: E, cam: dev.createBuffer({ size: CAMF * 4, usage: U.UNIFORM | U.STORAGE | U.COPY_SRC | U.COPY_DST }), camData: new Float32Array(CAMF), depth: null, w: 0, h: 0, paper: true, nq: 0, psd: null, base: base || null, win: null };
    const B = (b, type) => ({ binding: b, visibility: b ? GPUShaderStage.VERTEX : GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: type } }); // 0, the camera's numbers: the fragments read dark mode there
    R.bgl = base ? base.bgl : dev.createBindGroupLayout({ entries: [B(0, 'uniform'), B(1, 'read-only-storage'), B(2, 'read-only-storage'), B(3, 'read-only-storage'), B(4, 'read-only-storage'), B(5, 'read-only-storage'), B(6, 'read-only-storage'), B(8, 'read-only-storage')] });
    R.bg = dev.createBindGroup({ layout: R.bgl, entries: [{ binding: 0, resource: { buffer: R.cam } }].concat(['pos', 'old', 'lnk', 'lne', 'trn', 'mrk'].map((k, i) => ({ binding: i + 1, resource: { buffer: E.buf[k] } }))).concat([{ binding: 8, resource: { buffer: E.buf.sqr } }]) }); // sqr: the flaps' table after the squares
    const Wv = worldMesh(E.W); R.wn = Wv.length / 9; R.gn = Wv.gn || 0; R.gp = Wv.gp || 0; R.valley = false; R.terr = null; // the world's triangles: place, normal, color: 9 floats a vertex. The ground's R.gn vertices come first (build 198: its mesh,
    // then the far field). Build 199: the mesh's own R.gp vertices (its triangles and its skirt) come first of them; in the valley only they draw, with the valley's terrain (R.terr) round them
    const Lv = groundLines(E.W); R.reach = (E.W && field(E.W).lines) || 1; R.ln = Lv.length / 6; R.lbuf = dev.createBuffer({ size: Math.max(24, Lv.byteLength), usage: U.VERTEX | U.COPY_DST }); if (Lv.length) dev.queue.writeBuffer(R.lbuf, 0, Lv); // the ground's meter lines: 6 floats a vertex, its own end and its line's other end
    R.wbuf = dev.createBuffer({ size: Math.max(36, Wv.byteLength), usage: U.VERTEX | U.COPY_DST }); if (Wv.length) dev.queue.writeBuffer(R.wbuf, 0, Wv);
    if (base) { R.sview = base.sview; R.ssam = base.ssam; } else { // build 216: the shadow's picture: 4 samples a pixel, resolved into one, so its edges are smooth
      const tex = (n, u) => dev.createTexture({ size: [SHADE.size, SHADE.size], format: 'r8unorm', sampleCount: n, usage: u }); R.stex = tex(1, GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING); R.sms = tex(4, GPUTextureUsage.RENDER_ATTACHMENT); R.sview = R.stex.createView(); R.ssam = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' });
      R.sdesc = { colorAttachments: [{ view: R.sms.createView(), resolveTarget: R.sview, clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'discard' }] }; }
    R.shade = { on: false, sky: false, at: [0, 0, 0], reach: 1, light: lamp(Math.PI / 2, [0, 0, 1]), sun: sky(SKY0, Math.PI / 2, [0, 0, 1, 1]), az: Math.PI / 2, disc: Math.PI / 2, set: false }; // light: the way to the still light that casts the shadow (lamp); sun: the way to the disc in the sky; az, disc (build 223): the heading that each hangs on (rad), set once the plane has one
    R.wbgl = base ? base.wbgl : dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }, { binding: 22, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }, { binding: 23, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }] }); R.wbg = dev.createBindGroup({ layout: R.wbgl, entries: [{ binding: 0, resource: { buffer: R.cam } }, { binding: 22, resource: R.sview }, { binding: 23, resource: R.ssam }] }); // both stages: the lines' fragments read the eye
    R.nq = E.St && E.St.nQ && E.St.side && E.buf.pap ? E.St.nQ : 0; // the paper (build 147): a structure with no squares draws none
    if (base) { // build 179: the base's shaders, layouts and pipelines; this view's own paper sides and bind group
      if (!base.pbgl) R.nq = 0; // a base with no paper has no paper's pipelines
      for (const k of ['mod', 'pipePromise', 'wpipePromise', 'tpipePromise', 'lpipePromise', 'gpipePromise', 'cpipePromise', 'opipePromise', 'hpipePromise', 'bird', 'bpipePromise', 'upipePromise', 'pbgl', 'ppipePromise', 'ppipeInPromise']) R[k] = base[k];
      if (R.nq) { R.psd = dev.createBuffer({ size: R.nq * 4, usage: U.STORAGE | U.COPY_DST }); dev.queue.writeBuffer(R.psd, 0, sides(E.St)); R.pbg = dev.createBindGroup({ layout: R.pbgl, entries: [[0, R.cam], [1, E.buf.pos], [2, E.buf.old], [6, E.buf.mrk], [8, E.buf.sqr], [9, E.buf.pap], [10, R.psd], [12, E.buf.rst]].map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) }); }
      R.color = { view: null, clearValue: base.color.clearValue, loadOp: 'clear', storeOp: 'store' }; R.depthAtt = { view: null, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' }; R.desc = { colorAttachments: [R.color], depthStencilAttachment: R.depthAtt, timestampWrites: undefined };
      return R;
    }
    R.mod = dev.createShaderModule({ code: FBF.wgsl.draw });
    R.pipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.bgl] }), vertex: { module: R.mod, entryPoint: 'vs' }, fragment: { module: R.mod, entryPoint: 'fs', targets: [{ format: gpu.fmt }] }, primitive: { topology: 'line-list' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } });
    R.wpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.wbgl] }), vertex: { module: R.mod, entryPoint: 'vsW', buffers: [{ arrayStride: 36, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }, { shaderLocation: 2, offset: 24, format: 'float32x3' }] }] }, fragment: { module: R.mod, entryPoint: 'fsW', targets: [{ format: gpu.fmt }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } });
    R.tpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.wbgl] }), vertex: { module: R.mod, entryPoint: 'vsT', buffers: [{ arrayStride: 36, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }, { shaderLocation: 2, offset: 24, format: 'float32x3' }] }] }, fragment: { module: R.mod, entryPoint: 'fsT', targets: [{ format: gpu.fmt }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // build 199: the valley's terrain
    R.lpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.wbgl] }), vertex: { module: R.mod, entryPoint: 'vsL', buffers: [{ arrayStride: 24, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }] }] }, fragment: { module: R.mod, entryPoint: 'fsL', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'line-list' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' } }); // drawn right after the ground and before every other thing, so whatever stands on the ground covers them
    R.hpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.bgl] }), vertex: { module: R.mod, entryPoint: 'vsH', buffers: [{ arrayStride: 64, stepMode: 'instance', attributes: [0, 1, 2, 3].map((i) => ({ shaderLocation: i, offset: 16 * i, format: 'float32x4' })) }] }, fragment: { module: R.mod, entryPoint: 'fsH', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // build 216: the wheels, on the sticks' bind group
    R.upipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.bgl] }), vertex: { module: R.mod, entryPoint: 'vsU', buffers: [{ arrayStride: 64, stepMode: 'instance', attributes: [0, 1, 2, 3].map((i) => ({ shaderLocation: i, offset: 16 * i, format: 'float32x4' })) }] }, fragment: { module: R.mod, entryPoint: 'fsU', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // the first gun: the strokes of the critter, his gun and his shots, on the sticks' bind group
    R.opipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.wbgl] }), vertex: { module: R.mod, entryPoint: 'vsO' }, fragment: { module: R.mod, entryPoint: 'fsO', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'triangle-list' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' } }); // build 216: the sun and the moon, behind the world
    R.gpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.wbgl] }), vertex: { module: R.mod, entryPoint: 'vsG', buffers: [{ arrayStride: 16, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }] }] }, fragment: { module: R.mod, entryPoint: 'fsG', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'line-list' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' } }); // build 213: the ghosts of the missing legs, after everything that is there
    R.cpipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.bgl] }), vertex: { module: R.mod, entryPoint: 'vsC', buffers: [{ arrayStride: 16, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }] }] }, fragment: { module: R.mod, entryPoint: 'fsC', targets: [{ format: gpu.fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'line-list' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' } }); // build 214: the spider's crane and its web string, on the sticks' bind group (a strand's end stands on its joint)
    R.bird = birdMake(R); R.bpipePromise = R.bird.ready; // build 237: the birds
    if (R.nq) {
      R.psd = dev.createBuffer({ size: R.nq * 4, usage: U.STORAGE | U.COPY_DST }); dev.queue.writeBuffer(R.psd, 0, sides(E.St));
      R.pbgl = dev.createBindGroupLayout({ entries: [B(0, 'uniform'), B(1, 'read-only-storage'), B(2, 'read-only-storage'), B(6, 'read-only-storage'), B(8, 'read-only-storage'), B(9, 'read-only-storage'), B(10, 'read-only-storage'), B(12, 'read-only-storage')] }); // the buffers that vsP reads: 7 of the 8 that a stage may bind (build 148: the flaps and the rest places, and the pieces no more)
      R.pbg = dev.createBindGroup({ layout: R.pbgl, entries: [[0, R.cam], [1, E.buf.pos], [2, E.buf.old], [6, E.buf.mrk], [8, E.buf.sqr], [9, E.buf.pap], [10, R.psd], [12, E.buf.rst]].map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) });
      const pp = (cull, s) => dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.pbgl] }), vertex: { module: R.mod, entryPoint: 'vsP' }, fragment: { module: R.mod, entryPoint: 'fsP', targets: [{ format: gpu.fmt }] }, primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: cull }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less', depthBias: 4 * s, depthBiasSlopeScale: 2 * s, depthBiasClamp: 1e-4 * s } });
      // build 150, what shows (visS, visR in draw.wgsl; spec 5.4): the view's history (vis, 2 words a square), the draw's answer (vout, 4 words) and the kernels' numbers (vu). Each of the two
      // kernels has its own bind group with only its buffers, so the two dispatches in a row share none (spec 14.4, the phone's rule from build 97: a bind group kept across two dispatches read
      // stale data there, and visR reads what visS wrote). visS: vsP's buffers but the squares' sides, and vis (7 of the 8 storage buffers that a stage may bind). visR: vis and vout
      const C = (b, type) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: type } });
      R.vis = dev.createBuffer({ size: R.nq * 8, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }); R.vout = dev.createBuffer({ size: 32, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }); R.vu = dev.createBuffer({ size: 32, usage: U.UNIFORM | U.COPY_DST }); R.vuData = new Uint32Array(8);
      R.visj = dev.createBuffer({ size: Math.ceil(E.n / 4) * 16, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }); R.gone0 = 3 * E.n + 16 + Math.ceil(E.n / 64) + E.n; R.zero = new Uint32Array(Math.max(2 * R.nq, Math.ceil(E.n / 4) * 4)); // build 153: the joints' history (visj, a word a joint), where the pieces' table keeps its word a joint for a part that left (particle/frame.wgsl's pcG), and zeros for forget
      const group = (layout, list) => dev.createBindGroup({ layout: layout, entries: list.map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) });
      R.vbgl = dev.createBindGroupLayout({ entries: [C(0, 'uniform'), C(1, 'read-only-storage'), C(2, 'read-only-storage'), C(6, 'read-only-storage'), C(8, 'read-only-storage'), C(9, 'read-only-storage'), C(12, 'read-only-storage'), C(13, 'uniform'), C(14, 'storage')] });
      R.vbg = group(R.vbgl, [[0, R.cam], [1, E.buf.pos], [2, E.buf.old], [6, E.buf.mrk], [8, E.buf.sqr], [9, E.buf.pap], [12, E.buf.rst], [13, R.vu], [14, R.vis]]); // visS
      R.vrbgl = dev.createBindGroupLayout({ entries: [C(13, 'uniform'), C(14, 'storage'), C(15, 'storage')] });
      R.vrbg = group(R.vrbgl, [[13, R.vu], [14, R.vis], [15, R.vout]]); // visR
      R.vjbgl = dev.createBindGroupLayout({ entries: [C(0, 'uniform'), C(1, 'read-only-storage'), C(2, 'read-only-storage'), C(13, 'uniform'), C(16, 'storage')] }); // build 153, what shows for a cut part: two kernels more, each with its own bind group, as the two above
      R.vjbg = group(R.vjbgl, [[0, R.cam], [1, E.buf.pos], [2, E.buf.old], [13, R.vu], [16, R.visj]]); // visJ: the joints as the frame drew them, and their history
      R.vpbgl = dev.createBindGroupLayout({ entries: [C(13, 'uniform'), C(15, 'storage'), C(16, 'storage'), C(17, 'read-only-storage')] });
      R.vpbg = group(R.vpbgl, [[13, R.vu], [15, R.vout], [16, R.visj], [17, E.buf.pcs]]); // visP: that history, the particle engine's pieces, and the answer's second half
      const vp = (name, layout) => dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module: R.mod, entryPoint: name } });
      R.vsPromise = vp('visS', R.vbgl); R.vrPromise = vp('visR', R.vrbgl); R.vjPromise = vp('visJ', R.vjbgl); R.vpPromise = vp('visP', R.vpbgl);
      R.spipePromise = dev.createRenderPipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [R.pbgl] }), vertex: { module: R.mod, entryPoint: 'vsS' }, fragment: { module: R.mod, entryPoint: 'fsS', targets: [{ format: 'r8unorm' }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, multisample: { count: 4 } }); // build 216: the paper as the sun sees it
      R.ppipePromise = pp('back', -1); R.ppipeInPromise = pp('front', 1); // the paper's outside (its front faces) with a depth bias toward the eye, its inside with one away from it. A line a pixel wide takes its depth on the stick, up to half a pixel
      // from the pixel's middle, where the paper takes its own. On paper seen at a low angle that is millimeters of depth, so the bias follows the paper's slope (2 pixels of it, and never more than 1e-4 of the depth's range)
    }
    { // build 208: the camera's aim on the GPU (draw.wgsl's aimC): its numbers (aimu), the anchor (anc), and the camera's buffer as aimC writes it
      const A = (b, type) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: type } }), bgl = dev.createBindGroupLayout({ entries: [A(18, 'uniform'), A(19, 'read-only-storage'), A(20, 'storage'), A(21, 'storage')] });
      R.aimu = dev.createBuffer({ size: 64, usage: U.UNIFORM | U.COPY_DST }); R.anc = dev.createBuffer({ size: 48, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }); R.aimF = new Float32Array(16); R.aimU = new Uint32Array(R.aimF.buffer); R.aimK = 0; // aimK: the newest step of the draw before
      R.abg = dev.createBindGroup({ layout: bgl, entries: [[18, R.aimu], [19, E.buf.sum], [20, R.anc], [21, R.cam]].map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) });
      R.aimPromise = dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), compute: { module: R.mod, entryPoint: 'aimC' } });
    }
    R.color = { view: null, clearValue: DAY, loadOp: 'clear', storeOp: 'store' }; // a pastel sky for now
    R.depthAtt = { view: null, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' };
    R.desc = { colorAttachments: [R.color], depthStencilAttachment: R.depthAtt, timestampWrites: undefined };
    return R;
  }
  async function ready(R) { R.pipe = await R.pipePromise; R.wpipe = await R.wpipePromise; R.tpipe = await R.tpipePromise; R.lpipe = await R.lpipePromise; R.gpipe = await R.gpipePromise; R.cpipe = await R.cpipePromise; R.opipe = await R.opipePromise; R.hpipe = await R.hpipePromise; await R.bpipePromise; R.upipe = await R.upipePromise; if (!R.base) R.aimPipe = await R.aimPromise; if (R.nq) { if (!R.base) R.spipe = await R.spipePromise; R.ppipe = await R.ppipePromise; R.ppipeIn = await R.ppipeInPromise; if (!R.base) { R.vsPipe = await R.vsPromise; R.vrPipe = await R.vrPromise; R.vjPipe = await R.vjPromise; R.vpPipe = await R.vpPromise; } } return R; }
  const CAMF = 80; // the camera's uniform in floats (render/draw.wgsl's Cam: 320 bytes; build 198 adds gnd, build 199 pat and fog, build 216 the sun, the shadow's picture and the disc in the sky, and the campfire's build a fire's light)
  const SHADE = { size: 1024, line: 1 / 420, dark: 0.7, more: 1.12 }; // build 216, Claude's numbers: the shadow picture's side (px), the outline's half width as a share of the screen's short side, how strong it shows, and how far the picture reaches past the plane's own reach
  const LAMP = { up: 45, side: 5 }; // the light that casts the plane's shadow (Tony, 2026-12-25, 15:05: "Take away the sky travel moving light point for the plane shadow strokes, so it's a cleaner height indicator. Put it behind the camera."). It stands still: behind the plane's heading, side degrees to its left as the following cam does (proc/nav.js's SIDE), and up degrees over the ground (Claude's number: at 45 the shadow lies as far ahead of the plane as the plane is high, and a tail hides it only near the ground).
  // So the shadow lies straight under the plane on the screen. On the ground they meet, and with the height the shadow goes down the screen and gets smaller, and by nothing else. It hangs on the heading and not on the camera itself, so a crash's swing round the plane does not move it (build 223: "it's wierd on the camera"). Up to build 235 the sun and the moon cast it from their orbit
  const SKY = { day: 600, night: 120, tilt: 8, size: 2.4, start: 0.2, turn: [0.25, 1.5, 15], pace: [[0, -9], [0.15, 32], [0.65, 50], [0.8, 160], [1, 189]] }; // build 216 (Tony, 2026-12-24, 01:04: "It's gotta be  chasing light so we can see it when moving. That counters the anestheticof flying into sunset. We will compromise, and we're gonna add day/night  just do it quick and fake 10 on 2 off and a sun and moon fly across the sky over those spans."):
  // 10 minutes of sun and 2 of moon, in real time. Since the shadow has a light of its own (LAMP) this is the disc in the sky alone. Claude's numbers, in degrees: the orbit leans this far off the zenith to the left; the disc's radius; and the pace: how far along the orbit the disc stands at a share of its span. The ground hides it, and the valley falls ahead, so the orbit begins and ends 9 degrees under the horizon. For half of the
  // span it stands 32 to 50 degrees up behind the plane. start: the share of the day at which the page opens. turn: how fast each turns with the plane's heading (proc/nav.js's nose; build 223, Tony, 2026-12-24, 15:01: "The shadow should anchor on plane heading, it's wierd on the camera."): the light that casts the shadow within 0.25 s, and no turn of the camera moves it. The disc in the sky turns after the same heading:
  // within 1.5 s while it stands behind the plane, and within 15 s while it is ahead, where the player sees it, so it stays a far thing there. Builds 216 to 222 turned both after the camera
  function sky(t, az, o) { // where the sun or the moon stands at the time t (s), on an orbit that sets toward az (rad, from x to y): o[0..2] the way to it, o[3] 1 the sun, 2 the moon. Both rise behind the plane, so their light chases it and its shadow lies ahead, and both set ahead of it
    const T = SKY.day + SKY.night, A = SKY.pace, D = Math.PI / 180; let q = t % T; if (q < 0) q += T; const moon = q >= SKY.day, f = moon ? (q - SKY.day) / SKY.night : q / SKY.day; let i = 0; while (i < A.length - 2 && f > A[i + 1][0]) i++;
    const a = (A[i][1] + (A[i + 1][1] - A[i][1]) * (f - A[i][0]) / (A[i + 1][0] - A[i][0])) * D, go = -Math.cos(a), side = Math.sin(a) * Math.sin(SKY.tilt * D); o[0] = go * Math.cos(az) - side * Math.sin(az); o[1] = go * Math.sin(az) + side * Math.cos(az); o[2] = Math.sin(a) * Math.cos(SKY.tilt * D); o[3] = moon ? 2 : 1; return o;
  }
  function nightOf(R) { const s = R.shade && R.shade.sky ? R.shade.sun : null; return s ? FBF.land.night(s[3] === 2, Math.asin(s[2]) * 180 / Math.PI) : 0; } // how much of the night is here (build 283's one number, render/land.js's night): 0 by day, 1 with the moon up
  function lamp(az, o, up = LAMP.up, side = LAMP.side) { const D = Math.PI / 180, a = az - Math.PI - side * D, u = up * D; o[0] = Math.cos(u) * Math.cos(a); o[1] = Math.cos(u) * Math.sin(a); o[2] = Math.sin(u); return o; } // the way to the shadow's light for a plane that heads for az (rad, from x to y); up, side: a view that stands elsewhere has its own (brushlab)
  function turned(az, head, i, dt) { let d = (head - az) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return az + d * (1 - Math.exp(-dt / SKY.turn[i])); } // an orbit's way after dt s toward the heading, at the pace i of SKY.turn
  const SKY0 = SKY.day * SKY.start; // the sky's time when the page opens
  const SU = [1, 0, 0], SV = [0, 1, 0]; // two ways square to the light's and to each other: across the shadow's picture and down it
  function worldMesh(W) { // the ground (its mesh, then the field around it) and each capsule as a tube of 16 sides with a cap of 16 fans at each end. Its gn: the ground's vertices at its start
    const v = [];
    if (!W) return new Float32Array(0);
    const tri = (a, b, c, n, col) => { for (const p of [a, b, c]) v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2]); };
    const g = W.ground, gc = [0.55, 0.62, 0.45], fd = field(W), reach = fd.reach, X = fd.X, B = fd.B, quad = (a, b, c, d) => { if (a[0] === d[0] && a[1] === d[1] && b[0] === c[0] && b[1] === c[1]) return; tri([a[0], a[1], g], [b[0], b[1], g], [c[0], c[1], g], [0, 0, 1], gc); tri([a[0], a[1], g], [c[0], c[1], g], [d[0], d[1], g], [0, 0, 1], gc); };
    const M = W.mesh, x0 = M ? M.x0 : -fd.near, y0 = M ? M.y0 : -fd.near, x1 = M ? M.x0 + M.N * M.dg : fd.near, y1 = M ? M.y0 + M.N * M.dg : fd.near;
    if (M) { const P = patchVerts(M, g); for (let i = 0; i < P.length; i++) v.push(P[i]); } // build 198: the ground's mesh, the step's own triangles; build 199: with its skirt
    else quad([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    const gp = v.length / 9;
    // build 149: the ground near home is its own triangles (since build 198 the mesh), and the rest of the field lies around it in four parts (none in a throw's world: its field is the mesh)
    quad([-X, -B], [X, -B], [x1, y0], [x0, y0]); quad([X, -B], [X, reach], [x1, y1], [x1, y0]); quad([X, reach], [-X, reach], [x0, y1], [x1, y1]); quad([-X, reach], [-X, -B], [x0, y0], [x0, y1]);
    const gn = v.length / 9, bark = [0.42, 0.33, 0.25], N = 16;
    for (const cp of W.caps) {
      const a = cp.a, b = cp.b, r = cp.r, ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(ax[0], ax[1], ax[2]), u = ax.map((x) => x / L);
      const t0 = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], p = [u[1] * t0[2] - u[2] * t0[1], u[2] * t0[0] - u[0] * t0[2], u[0] * t0[1] - u[1] * t0[0]], pl = Math.hypot(p[0], p[1], p[2]), e1 = p.map((x) => x / pl), e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
      const ring = (c, i) => { const th = 2 * Math.PI * i / N, n = [Math.cos(th) * e1[0] + Math.sin(th) * e2[0], Math.cos(th) * e1[1] + Math.sin(th) * e2[1], Math.cos(th) * e1[2] + Math.sin(th) * e2[2]]; return { p: [c[0] + r * n[0], c[1] + r * n[1], c[2] + r * n[2]], n: n }; };
      for (let i = 0; i < N; i++) {
        const a0 = ring(a, i), a1 = ring(a, i + 1), b0 = ring(b, i), b1 = ring(b, i + 1), nm = [(a0.n[0] + a1.n[0]) / 2, (a0.n[1] + a1.n[1]) / 2, (a0.n[2] + a1.n[2]) / 2];
        tri(a0.p, a1.p, b1.p, nm, bark); tri(a0.p, b1.p, b0.p, nm, bark);
        for (const [c, s] of [[a, -1], [b, 1]]) { // the ends: a dome of two rings, so the joints between capsules look round
          for (let k = 0; k < 2; k++) {
            const f0 = k / 2, f1 = (k + 1) / 2, ph0 = f0 * Math.PI / 2, ph1 = f1 * Math.PI / 2;
            const q = (i2, ph) => { const th = 2 * Math.PI * i2 / N, rr = r * Math.cos(ph), hz = s * r * Math.sin(ph), n = [Math.cos(th) * e1[0] + Math.sin(th) * e2[0], Math.cos(th) * e1[1] + Math.sin(th) * e2[1], Math.cos(th) * e1[2] + Math.sin(th) * e2[2]]; return [c[0] + rr * n[0] + hz * u[0], c[1] + rr * n[1] + hz * u[1], c[2] + rr * n[2] + hz * u[2]]; };
            const P00 = q(i, ph0), P01 = q(i + 1, ph0), P10 = q(i, ph1), P11 = q(i + 1, ph1), mid = q(i + 0.5, (ph0 + ph1) / 2), nn = [(mid[0] - c[0]) / r, (mid[1] - c[1]) / r, (mid[2] - c[2]) / r];
            if (s > 0) { tri(P00, P01, P11, nn, bark); tri(P00, P11, P10, nn, bark); } else { tri(P00, P11, P01, nn, bark); tri(P00, P10, P11, nn, bark); }
          }
        }
      }
    }
    const out = new Float32Array(v); out.gn = gn; out.gp = gp; return out;
  }
  const GC = [0.55, 0.62, 0.45], SKIRT = 1.5; // the ground's color, and the mesh's skirt (m): its sides reach this far down, so the valley's terrain round it shows no crack (build 199)
  function patchVerts(M, g, out) { // the ground mesh's triangles (proc/world.js's tri: each cell split along its diagonal from (i, j) to (i + 1, j + 1)), each lit by its own face, then (build 199) a skirt
    // down each side. 9 floats a vertex: place, normal, color. Into out (made when none): 6 N^2 + 24 N vertices
    const N = M.N, n = (6 * N * N + 24 * N) * 9, o = out || new Float32Array(n); let k = 0;
    const put = (x, y, z, nx, ny, nz, c) => { o[k++] = x; o[k++] = y; o[k++] = z; o[k++] = nx; o[k++] = ny; o[k++] = nz; o[k++] = c[0]; o[k++] = c[1]; o[k++] = c[2]; };
    const colOf = M.mode === 1 && M.kind ? (x, y) => kindColor(M.kind[Math.min(M.kn - 1, Math.max(0, Math.round(y - M.y0))) * M.kn + Math.min(M.kn - 1, Math.max(0, Math.round(x - M.x0)))]) : () => GC; // the nearest metre's kind (proc/world.js's patch)
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (let t = 0; t < 2; t++) {
      const T = FBF.world.tri(M, i, j, t === 1), ux = T[3] - T[0], uy = T[4] - T[1], uz = T[5] - T[2], wx = T[6] - T[0], wy = T[7] - T[1], wz = T[8] - T[2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const c = colOf((T[0] + T[3] + T[6]) / 3, (T[1] + T[4] + T[7]) / 3);
      put(T[0], T[1], g + T[2], nx, ny, nz, c); put(T[3], T[4], g + T[5], nx, ny, nz, c); put(T[6], T[7], g + T[8], nx, ny, nz, c);
    }
    const N1 = N + 1, H = (i, j) => g + M.h[j * N1 + i], X = (i) => M.x0 + i * M.dg, Y = (j) => M.y0 + j * M.dg, sc = [GC[0] * 0.7, GC[1] * 0.7, GC[2] * 0.7];
    const wall = (xa, ya, za, xb, yb, zb, nx, ny) => { put(xa, ya, za, nx, ny, 0, sc); put(xb, yb, zb, nx, ny, 0, sc); put(xb, yb, zb - SKIRT, nx, ny, 0, sc); put(xa, ya, za, nx, ny, 0, sc); put(xb, yb, zb - SKIRT, nx, ny, 0, sc); put(xa, ya, za - SKIRT, nx, ny, 0, sc); };
    for (let i = 0; i < N; i++) { wall(X(i), Y(0), H(i, 0), X(i + 1), Y(0), H(i + 1, 0), 0, -1); wall(X(i), Y(N), H(i, N), X(i + 1), Y(N), H(i + 1, N), 0, 1); wall(X(0), Y(i), H(0, i), X(0), Y(i + 1), H(0, i + 1), -1, 0); wall(X(N), Y(i), H(N, i), X(N), Y(i + 1), H(N, i + 1), 1, 0); }
    return o;
  }
  const KC = [[0.40, 0.50, 0.55], [0.55, 0.62, 0.42], [0.66, 0.55, 0.42], [0.58, 0.40, 0.30], [0.64, 0.58, 0.44], [0.50, 0.63, 0.36], [0.82, 0.72, 0.54], [0.74, 0.70, 0.62], [0.52, 0.38, 0.26], [0.86, 0.84, 0.80]]; // build 202: the road's gravel, a bridge's planks, the house // build 199: the valley's colors by kind (proc/valley.js's KIND):
  // water, floor, wall, cliff, bench, farm, the desert's rim (Claude's stand-ins until the painting's brush)
  function kindColor(k) { return KC[k] || GC; }
  function world(R) { // build 202: the world's triangles again (the start's tree's capsules moved with the world's scale: proc/world.js's treeCaps), the ground mesh first, as create makes them
    const Wv = worldMesh(R.E.W); R.wn = Wv.length / 9; R.gn = Wv.gn || 0; R.gp = Wv.gp || 0; R.pv = null;
    if (R.wbuf.size < Wv.byteLength) { R.wbuf.destroy(); R.wbuf = R.dev.createBuffer({ size: Math.max(36, Wv.byteLength), usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }); }
    if (Wv.length) R.dev.queue.writeBuffer(R.wbuf, 0, Wv); R.valley = !!(R.E.W && R.E.W.mesh && R.E.W.mesh.mode === 1);
  }
  function ground(R) { // build 199: the ground mesh moved (proc/main.js's patchApply): its triangles and its skirt again, and the view's mode (home's flat ground, or the valley's terrain round the mesh)
    const W = R.E.W; if (!W || !W.mesh || !R.gp) return;
    R.pv = patchVerts(W.mesh, W.ground, R.pv); R.dev.queue.writeBuffer(R.wbuf, 0, R.pv, 0, R.gp * 9); R.valley = W.mesh.mode === 1;
  }
  function field(W) { const S = W.mesh ? W.mesh.N * W.mesh.dg / 2 : 6; return W.glide ? { X: 2000, B: 2000, reach: 2000, lines: 100, near: S } : { X: S, B: S, reach: S, lines: 0, near: S }; } // the ground's field: behind home by B, ahead by the reach, and X to each side. The throws' worlds:
  // the mesh, 16 m on a side around the fork (build 198; a square 12 m on a side before). With a cruise in the world (build 135): 2 km each way, so the floor's picture reaches the horizon, with lines out to 100 m, past where they fade.
  // Build 149, a finding: a triangle that reaches 2 km and passes behind the eye has no exact depth near the eye. The software GPU cuts it at the eye's near plane, where its corners lie
  // millions of pixels off the screen, and its depth across the screen then misses by centimeters. So paper that lay on the ground, or 2 cm over it, went behind the ground as the eye moved.
  // The ground within `near` of home is its own two triangles (their depth is exact: the throws' field of build 104), and the far field's triangles do not cover it
  function groundLines(W) { // a line each meter, both ways, out to the field's lines. Only with a cruise in the world (the throws' small ground needs none)
    if (!W || !W.glide) return new Float32Array(0);
    const v = [], g = W.ground, R = field(W).lines;
    for (let x = -R; x <= R; x++) v.push(x, -R, g, x, R, g, x, R, g, x, -R, g); // each vertex carries its line's other end, so the shader can cut the line at the eye's plane (build 135)
    for (let y = -R; y <= R; y++) v.push(-R, y, g, R, y, g, R, y, g, -R, y, g);
    return new Float32Array(v);
  }
  function resize(R, w, h) { // a new depth buffer when the canvas changes size
    if (w === R.w && h === R.h) return;
    if (R.depth) R.depth.destroy();
    R.depth = R.dev.createTexture({ size: [w, h], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT });
    R.depthAtt.view = R.depth.createView(); R.w = w; R.h = h;
  }
  function aimAt(R, enc, aim, k) { // build 208: before the draw, the GPU moves the view onto the plane as this frame draws it (draw.wgsl's aimC). aim: proc/nav.js's; k: the newest step
    const u = R.aimU, f = R.aimF; u[0] = k; u[1] = Math.max(0, k - R.aimK); u[2] = aim.cut || k < R.aimK || k - R.aimK > FBF.LAYOUT.sumSlots - 2 ? 1 : 0; u[3] = FBF.LAYOUT.sumSlots; f[4] = aim.at[0]; f[5] = aim.at[1]; f[6] = aim.at[2]; f[7] = aim.w; f[8] = aim.J[0]; f[9] = aim.J[1]; f[10] = aim.J[2]; u[11] = aim.k; u[12] = aim.set < 0 ? 0xFFFFFFFF : aim.set; u[13] = aim.two === k ? 1 : 0; R.aimK = k; // (build 241: the balance point's jumps, up to the step aim.k, and the newest set)
    R.dev.queue.writeBuffer(R.aimu, 0, f); const cp = enc.beginComputePass(); cp.setPipeline(R.aimPipe); cp.setBindGroup(0, R.abg); cp.dispatchWorkgroups(1); cp.end();
  }
  function draw(R, enc, vp, fn, ts, aim) { stage(R, enc, vp, fn, aim); R.color.clearValue = R.dark ? NIGHT : DAY; R.desc.timestampWrites = ts; paint(R, enc.beginRenderPass(R.desc), R.bg, R.wbg, R.pbg, 0); } // one picture: what it needs, then its own pass
  function stage(R, enc, vp, fn, aim, late) { // what a picture needs before its pass, whoever paints it (this file, or the brush: render/brush.js): the camera's numbers, with the sticks blended at fn[FBF.FN.alpha] between the two newest steps, the shadow's picture and the birds' pictures. aim (build 208): the game's view follows the plane (proc/nav.js's aim), or none. late (build 344): the caller draws the shadow's picture itself, from the paper's corners that its kernel has (render/brush.js)
    const c = R.camData;
    for (let i = 0; i < 16; i++) c[i] = vp[i];
    c[16] = fn[FBF.FN.alpha]; c[17] = FBF.PHYS.build.glue.whole * 2 * FBF.PHYS.build.glue.strength * FBF.PHYS.build.glue.t / (FBF.PHYS.build.glue.E * FBF.PHYS.build.stick.width); // the glue's break bend at a whole joint (build 230: 0.043 rad) shows the full warm color
    const At = FBF.engine.sqrAt(R.E.St); c[18] = At.flaps; c[19] = At.rows - At.flaps; c[30] = FBF.FLAP.words(fn, FBF.FN.flap, c, 20, fn[FBF.FN.split]); // where the flaps start in sqr, the vec4s from there to the spars' rows (the flap words, then the gear words), and the flaps as the newest step takes them
    c[31] = R.E.St.nS; // the paper (build 147): a square's marks follow the sticks' in mrk
    c[32] = fn[FBF.FN.eye]; c[33] = fn[FBF.FN.eye + 1]; c[34] = fn[FBF.FN.eye + 2]; c[35] = 0.5 * R.h / Math.tan(0.5 * fn[FBF.FN.eye + 3]); // the eye, and the pixels a meter takes at a meter from it
    const W = R.E.W, fl = W && W.glide && fn[FBF.FN.follow] > 0.5 && !R.valley; // in a cruise the floor's picture follows the plane, W.glide m under its smoothed height (proc/nav.js), and never under the ground itself: a plane that near sees the ground.
    // Build 199: not in the valley, whose ground stays where it is (Tony's "A, ish")
    if (R.valley && W) terrainUpdate(R, fn[FBF.FN.eye], fn[FBF.FN.eye + 1]); // build 199: the valley's tiles round the eye
    c[36] = fl ? fn[FBF.FN.floor] : 0; c[37] = fl ? fn[FBF.FN.floor + 1] : 0; c[38] = fl ? Math.max(0, fn[FBF.FN.floor + 2] - W.Wd.W.glide - W.ground) : 0; c[39] = R.reach; // and the lines' reach, for their fade toward the field's end
    if (FBF.tone) R.dark = FBF.tone.dark; c[41] = R.dark || 0; c[43] = 2 * R.E.nS + (R.E.St ? R.E.St.nQ : 0); /* build 347: where the squares' counts start in mrk (feathers) */ // dark mode (render/tone.js); a lab has its own switch
    c[40] = R.gn; // build 198: the ground's vertices at the world's start (draw.wgsl's vsW shifts them alone)
    const M = W && W.mesh; // build 199: in the valley, the mesh's square, where the terrain draws nothing (draw.wgsl's fsT), and the terrain's fog; elsewhere a square that holds nothing
    if (R.valley && M) { c[44] = M.x0; c[45] = M.y0; c[46] = M.x0 + M.N * M.dg; c[47] = M.y0 + M.N * M.dg; } else { c[44] = 1; c[45] = 1; c[46] = -1; c[47] = -1; } c[48] = TT.fog[0]; c[49] = TT.fog[1];
    { const S = R.shade, L = S.light, k = 0.5 / (SHADE.more * S.reach), on = S.on && !!R.spipe && R.nq > 0; // build 216: the light, and the shadow's picture round the plane
      const n = Math.hypot(L[0], L[1]) || 1; SU[0] = -L[1] / n; SU[1] = L[0] / n; SU[2] = 0; SV[0] = L[1] * SU[2] - L[2] * SU[1]; SV[1] = L[2] * SU[0] - L[0] * SU[2]; SV[2] = L[0] * SU[1] - L[1] * SU[0]; // (the light never comes from the zenith)
      const du = SU[0] * S.at[0] + SU[1] * S.at[1] + SU[2] * S.at[2], dv = SV[0] * S.at[0] + SV[1] * S.at[1] + SV[2] * S.at[2];
      for (let i = 0; i < 3; i++) { c[52 + i] = L[i]; c[56 + i] = k * SU[i]; c[60 + i] = k * SV[i]; } c[55] = on ? 1 : 0; c[59] = 0.5 - k * du; c[63] = 0.5 - k * dv; c[64] = L[0] * S.at[0] + L[1] * S.at[1] + L[2] * S.at[2]; c[65] = Math.max(1, SHADE.line * Math.min(R.w, R.h)); c[66] = SHADE.dark; c[67] = S.sun[2];
      { const Fr = R.fire, n9 = Fr && Fr[3] > 0 ? nightOf(R) : 0; for (let i = 0; i < 4; i++) c[72 + i] = n9 > 0 ? Fr[i] : 0; c[42] = Fr ? (R.close || 0) * n9 : 0; c[76] = Fr ? Fr[4] : 0; c[77] = n9; c[78] = R.w; c[79] = R.h; } // a fire's light (proc/camp.js): its place, its reach and its clock. By day it has none
      c[68] = R.valley && S.sky ? S.sun[3] : 0; c[69] = Math.tan(SKY.size * Math.PI / 180); c[70] = S.sun[0]; c[71] = S.sun[1]; }
    R.dev.queue.writeBuffer(R.cam, 0, c);
    if (aim && aim.on) aimAt(R, enc, aim, fn[FBF.FN.step]);
    if (c[55] > 0 && !late) { const sp = enc.beginRenderPass(R.sdesc); sp.setPipeline(R.spipe); sp.setBindGroup(0, R.pbg); sp.draw(R.nq * 6); sp.end(); }
    R.tex = R.ctx.getCurrentTexture(); R.color.view = R.tex.createView();
    if (R.bn > 0) birdPics(R, enc, 0, vp, R.cam, c, R.w, R.h);
  }
  function paint(R, pass, bg, wbg, pbg, v) { // one view's pass (build 198: the main view's, or the bird camera's window's), with that view's bind groups on its camera
    if (R.wn > 0) { // the world, then the sticks: the ground, its lines, then the tree
      pass.setPipeline(R.wpipe); pass.setBindGroup(0, wbg); pass.setVertexBuffer(0, R.wbuf); if (R.gn > 0) pass.draw(R.valley ? R.gp : R.gn); // build 199: in the valley the mesh alone, and the terrain round it
      if (R.ln > 0 && !R.valley) { pass.setPipeline(R.lpipe); pass.setVertexBuffer(0, R.lbuf); pass.draw(R.ln); pass.setPipeline(R.wpipe); pass.setVertexBuffer(0, R.wbuf); }
      if (R.wn > R.gn) pass.draw(R.wn - R.gn, 1, R.gn);
      const T = R.terr; if (R.valley && T && T.ready) { pass.setPipeline(R.tpipe); pass.setVertexBuffer(0, T.buf); for (let i = 0; i < T.slots; i++) if (T.key[i] !== null) pass.draw(T.vt, 1, i * T.vt); }
      if (R.valley && R.shade.sky) { pass.setPipeline(R.opipe); pass.setBindGroup(0, wbg); pass.draw(6); } // build 216: the sun or the moon
    }
    if (R.paper && R.nq) { pass.setPipeline(R.ppipe); pass.setBindGroup(0, pbg); pass.draw(R.nq * 6); pass.setPipeline(R.ppipeIn); pass.draw(R.nq * 6); } // the paper squares, two triangles each, their outsides and then their insides: they hide the sticks behind them
    pass.setPipeline(R.pipe); pass.setBindGroup(0, bg); pass.draw(R.E.nS * 4); // each stick as two half lines
    if (R.across) pass.draw(R.E.St.nT * 4, 1, R.E.nS * 4); // build 221: the sticks across bare squares, along their paper ties. R.across: is there one on the plane (proc/main.js)
    if (R.whn > 0) { pass.setPipeline(R.hpipe); pass.setVertexBuffer(0, R.whbuf); pass.draw(156, R.whn); } // build 216: the wheels
    if (R.bn > 0) birdPaint(R, pass, v || 0); // build 237: the birds: the cut paper that lies over the page, and the strokes in the drawing
    critters(R, pass, bg, v || 0); // the first gun's strokes, and the crew's
    if (R.hn > 0) { pass.setPipeline(R.gpipe); pass.setBindGroup(0, wbg); pass.setVertexBuffer(0, R.hbuf); pass.draw(R.hn, 3); }
    if (R.cn > 0) { pass.setPipeline(R.cpipe); pass.setBindGroup(0, bg); pass.setVertexBuffer(0, R.cbuf); pass.draw(R.cn, 3); }
    pass.end();
  }
  function shade(R, on, at, reach, t, head, dt) { const S = R.shade; S.on = on; S.sky = true; if (!S.set) { S.az = S.disc = isFinite(head) ? head : Math.PI / 2; S.set = isFinite(head); } else if (isFinite(head)) { S.disc = turned(S.disc, head, S.sun[0] * Math.cos(S.disc) + S.sun[1] * Math.sin(S.disc) > 0 ? 2 : 1, dt); S.az = turned(S.az, head, 0, dt); } sky(t, S.disc, S.sun); lamp(S.az, S.light); if (!on) return; for (let i = 0; i < 3; i++) S.at[i] = at[i]; S.reach = reach; } // build 216: the light and the outline of the paper's shadow for the draws from now on: round the plane's middle at (m), as far as its reach (m). t: the sky's time (s); head: the plane's heading (proc/nav.js's nose; NaN: it has none now, and the light keeps its way); dt: the real time since the draw before (s)
  function ghosts(R, f32, n) { // build 213: the missing legs' lines for the draws from now on: n points (x, y, z in the world, and how strong the line shows there), two a line; 0: none
    R.hn = n; if (!(n > 0)) return; if (!R.hbuf || R.hbuf.size < f32.byteLength) { if (R.hbuf) R.hbuf.destroy(); R.hbuf = R.dev.createBuffer({ size: f32.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }); }
    R.dev.queue.writeBuffer(R.hbuf, 0, f32, 0, n * 4);
  }
  function wheels(R, f32, n) { // build 216: the wheels for the draws from now on: n of 16 floats (draw.wgsl's vsH); 0: none
    R.whn = n; if (!(n > 0)) return; if (!R.whbuf || R.whbuf.size < f32.byteLength) { if (R.whbuf) R.whbuf.destroy(); R.whbuf = R.dev.createBuffer({ size: f32.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }); }
    R.dev.queue.writeBuffer(R.whbuf, 0, f32, 0, n * 16);
  }
  // ---- The birds (build 237; draw.wgsl's vsB to fsV). Each view (0 the main one, 1 the bird camera's window) has its own small pictures of the birds' cut paper, packed side by side in one texture
  // Build 251 (Tony, 2026-12-26: "And do a performance check."): a view takes the smallest of its textures (PAGES) that holds the frame's pictures, since a phone clears and stores a whole texture each time that it draws into it. Up to then both views shared one of 3584 by 1024, and 11 million pixels went through the memory in each frame
  const PAGES = [[[512, 256], [512, 512], [1024, 512], [1024, 1024]], [[256, 256], [512, 256], [512, 512]]];
  const BIRD = { max: 8, all: 16, px: 768, wide: 1024, ink: 0.0085, rim: 0.026, soft: 0.022, fall: 0.022, line: 0.0042 }; // Claude's numbers: the pictures of cut paper at once (build 243: 5, a raven's stones have their own; build 251: 7, for a wave; build 258: 8, the marks of the hits have one), the things in the list of a frame (those with a picture come first), a picture's longest side (px; build 251: 768 in place of 512, so a near bird is sharp, and 1024 for a picture that many birds share), and in shares of a bird's span: the ink edge, the paper's rim, the soft edge of its shadow, how far the shadow falls, and the ink lines inside
  function birdMake(R) {
    const dev = R.dev, U = GPUBufferUsage, T = GPUTextureUsage, V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT, X = { list: [], view: [{}, {}] }, attr = (n, first, off) => Array.from({ length: n }, (_, i) => ({ shaderLocation: first + i, offset: (off || 0) + 16 * i, format: 'float32x4' }));
    X.bgl = dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: V | F, buffer: { type: 'uniform' } }, { binding: 1, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 24, visibility: F, texture: {} }, { binding: 25, visibility: F, sampler: {} }, { binding: 26, visibility: F, texture: {} }, { binding: 27, visibility: F, sampler: {} }, { binding: 28, visibility: F, texture: {} }, { binding: 30, visibility: V, buffer: { type: 'uniform' } }] }); X.dgl = dev.createBindGroupLayout({ entries: [{ binding: 24, visibility: F, texture: {} }, { binding: 25, visibility: F, sampler: {} }] });
    X.cgl = dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: V | F, buffer: { type: 'uniform' } }, { binding: 1, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 2, visibility: V, buffer: { type: 'read-only-storage' } }, { binding: 29, visibility: V, buffer: { type: 'uniform' } }] }); X.turn = dev.createBuffer({ size: 48 * FBF.bird.TURNS, usage: U.UNIFORM | U.COPY_DST }); // build 251: each bird's turn (render/bird.js's table)
    const inst = { arrayStride: 96, stepMode: 'instance', attributes: attr(6, 4) }, over = { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } }, lay = (l) => dev.createPipelineLayout({ bindGroupLayouts: [l] });
    const cut = dev.createRenderPipelineAsync({ layout: lay(X.cgl), vertex: { module: R.mod, entryPoint: 'vsB', buffers: [{ arrayStride: FBF.bird.STRIDE, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'snorm8x4' }, { shaderLocation: 2, offset: 16, format: 'snorm8x4' }, { shaderLocation: 3, offset: 20, format: 'unorm8x4' }] }, inst] }, fragment: { module: R.mod, entryPoint: 'fsB', targets: [{ format: 'rgba8unorm' }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } });
    const own = dev.createRenderPipelineAsync({ layout: lay(X.cgl), vertex: { module: R.mod, entryPoint: 'vsB', buffers: [{ arrayStride: FBF.bird.STRIDE, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'snorm8x4' }, { shaderLocation: 2, offset: 16, format: 'snorm8x4' }, { shaderLocation: 3, offset: 20, format: 'unorm8x4' }] }, inst] }, fragment: { module: R.mod, entryPoint: 'fsB', targets: [{ format: R.fmt }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // what a bird carries, in the drawing
    const lie = dev.createRenderPipelineAsync({ layout: lay(X.bgl), vertex: { module: R.mod, entryPoint: 'vsQ', buffers: [inst] }, fragment: { module: R.mod, entryPoint: 'fsQ', targets: [{ format: R.fmt, blend: over }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' } }); // over the whole page: a bird that is outside our drawing is never behind it
    const card = dev.createRenderPipelineAsync({ layout: lay(X.bgl), vertex: { module: R.mod, entryPoint: 'vsQ', buffers: [inst] }, fragment: { module: R.mod, entryPoint: 'fsN', targets: [{ format: R.fmt, writeMask: 0 }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // build 331: its depth, for the crew who draws after it
    const shell = dev.createRenderPipelineAsync({ layout: lay(X.cgl), vertex: { module: R.mod, entryPoint: 'vsB', buffers: [{ arrayStride: FBF.bird.STRIDE, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'snorm8x4' }, { shaderLocation: 2, offset: 16, format: 'snorm8x4' }, { shaderLocation: 3, offset: 20, format: 'unorm8x4' }] }, inst] }, fragment: { module: R.mod, entryPoint: 'fsZ', targets: [{ format: R.fmt, writeMask: 0 }] }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' } }); // and of its body, which can lean over them
    const ink = dev.createRenderPipelineAsync({ layout: lay(X.bgl), vertex: { module: R.mod, entryPoint: 'vsV', buffers: [{ arrayStride: 4 * FBF.bird.PIECE, stepMode: 'instance', attributes: attr(7, 0) }] }, fragment: { module: R.mod, entryPoint: 'fsV', targets: [{ format: R.fmt, blend: over }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' } });
    const off = (e) => dev.createRenderPipelineAsync({ layout: lay(X.dgl), vertex: { module: R.mod, entryPoint: 'vsD', buffers: [{ arrayStride: 32, stepMode: 'instance', attributes: attr(2, 0) }] }, fragment: { module: R.mod, entryPoint: e, targets: [{ format: 'r8unorm' }] }, primitive: { topology: 'triangle-list' } }); // how far each place of a picture lies from its bird: the ink edge, the rim and the shadow follow from it
    X.ready = Promise.all([cut, lie, ink, off('fsD'), off('fsE'), own, card, shell]).then((p) => { X.card = p[6]; X.shell = p[7]; X.own = p[5]; X.cut = p[0]; X.lie = p[1]; X.ink = p[2]; X.far1 = p[3]; X.far2 = p[4]; });
    X.tex = []; X.hold = () => { if (X.pic) return; // the pictures: made with the first bird, so a flight with no bird keeps no memory for them
      const n = 256, d = new Uint8Array(n * n); let k = 12345; for (let i = 0; i < d.length; i++) { k = (Math.imul(k, 1664525) + 1013904223) >>> 0; d[i] = k >>> 24; } X.noise = dev.createTexture({ size: [n, n], format: 'r8unorm', usage: T.TEXTURE_BINDING | T.COPY_DST }); dev.queue.writeTexture({ texture: X.noise }, d, { bytesPerRow: n }, [n, n]);
      X.sam = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }); X.sam2 = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' }); X.pic = 1;
      X.pages = PAGES.map((L) => L.map(([w, h]) => { const p = { w: w, h: h, bg: null }, make = (format, k, use) => { const t = dev.createTexture({ size: [w / k, h / k], format: format, usage: T.RENDER_ATTACHMENT | (use ? T.TEXTURE_BINDING : 0) }); X.tex.push(t); return t.createView(); }, far = (v) => ({ colorAttachments: [{ view: v, clearValue: { r: 1, g: 0, b: 0, a: 1 }, loadOp: 'clear', storeOp: 'store' }] }), from = (v) => dev.createBindGroup({ layout: X.dgl, entries: [{ binding: 24, resource: v }, { binding: 25, resource: X.sam }] });
        p.pv = make('rgba8unorm', 1, 1); p.d1 = make('r8unorm', 2, 1); p.d2 = make('r8unorm', 2, 1); p.far1 = far(p.d1); p.far2 = far(p.d2); p.g1 = from(p.pv); p.g2 = from(p.d1); p.desc = { colorAttachments: [{ view: p.pv, clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' }], depthStencilAttachment: { view: make('depth24plus', 1, 0), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' } }; return p; })); };
    X.vb = (k, bytes) => { if (X[k] && X[k].size >= bytes) return X[k]; if (X[k]) X[k].destroy(); return (X[k] = dev.createBuffer({ size: Math.ceil(bytes * 1.25 / 4) * 4, usage: U.VERTEX | U.COPY_DST })); };
    return X;
  }
  function birds(R, buf, ink, list) { // the birds for the draws from now on. buf: the vertices of their cut paper; ink: their strokes (render/bird.js); list, a bird each: { first, count: its vertices; from, n: its strokes' pieces; at: its place; span (m); seed; a, b, t: the two joints of the plane that it holds plus 1 (0: none) and the share of the way between them, where its places count from; has: [first, count] the vertices of what it carries }.
    R.blist = list; R.bn = Math.min(BIRD.all, list.length); if (!(R.bn > 0)) return; const X = R.bird; X.hold(); X.buf = buf;
    const f = ink.f; for (let i = 0; i < R.bn; i++) { const b = list[i]; for (let q = b.from; q < b.from + b.n; q++) { const o = q * FBF.bird.PIECE; f[o + 24] = b.a || 0; f[o + 25] = b.b || 0; f[o + 26] = b.t || 0; } } X.strokes = ink;
    if (buf.n) R.dev.queue.writeBuffer(X.vb('mesh', buf.n * FBF.bird.STRIDE), 0, buf.b, 0, buf.n * FBF.bird.STRIDE); R.dev.queue.writeBuffer(X.turn, 0, buf.turn, 0, 12 * buf.turns); if (ink.n) R.dev.queue.writeBuffer(X.vb('ink9', ink.n * 4 * FBF.bird.PIECE), 0, f, 0, ink.n * FBF.bird.PIECE); // (build 251: the strokes once for both views)
  }
  const BODY = 2 * (BIRD.max + 1), BA = new Float32Array((BODY + BIRD.max) * 24), DT = new Float32Array(8 * BIRD.max), TZ = new Float32Array(8 * BIRD.max), TP = new Int32Array(4 * BIRD.max), BY = []; // TZ: each picture's size on the screen, its scale, its longest side and how far its edge reaches (px); TP: its place in the texture; BY: the pictures by their height
  function birdPack(W, H, s, n) { // the pictures side by side in rows, at the share s of the scale that they want: does the texture of W by H px hold them. Between two pictures 2 px stay empty, and each starts at an even place, since the picture of the distance has half the size
    let x = 0, y = 0, row = 0; for (let k = 0; k < n; k++) { const i = BY[k], z = 8 * i, w = Math.max(1, Math.floor(TZ[z] * TZ[z + 2] * s)), h = Math.max(1, Math.floor(TZ[z + 1] * TZ[z + 2] * s)), cw = 2 * Math.ceil(w / 2) + 2, ch = 2 * Math.ceil(h / 2) + 2; if (x + cw > W + 2) { x = 0; y += row; row = 0; } if (x + cw > W + 2 || y + ch > H + 2) return false; TP[4 * i] = x; TP[4 * i + 1] = y; TP[4 * i + 2] = w; TP[4 * i + 3] = h; x += cw; if (ch > row) row = ch; } return true;
  }
  const byHeight = (a, b) => TZ[8 * b + 1] * TZ[8 * b + 2] - TZ[8 * a + 1] * TZ[8 * a + 2], C9 = new Float64Array(12);
  function birdPics(R, enc, v, vp, cam, c, w, h) { // before a view's pass: where each bird's picture lies on that view's screen, and the picture itself. vp, c: the view's camera; cam: its buffer; w, h: its size (px)
    const X = R.bird, V = X.view[v], dev = R.dev, B = R.blist, E = R.E, Y = X.buf.f, U = X.buf.u, T = X.buf.turn, A = BA; if (!X.cut) return; V.on = V.on || new Uint8Array(BIRD.all); V.near = V.near || new Uint8Array(BIRD.all); const S = R.shade, tail = S.on ? vp[3] * S.at[0] + vp[7] * S.at[1] + vp[11] * S.at[2] + vp[15] + S.reach + 1 : 1e9; /* build 331: how deep the crew can be (m): the plane's far end and a jump more */ const at = (e) => ({ binding: e[0], resource: { buffer: e[1] } }); if (V.cam !== cam) { V.cam = cam; for (const p of X.pages[v]) p.bg = null; V.cbg = dev.createBindGroup({ layout: X.cgl, entries: [[0, cam], [1, (R.eyes || E.buf).pos], [2, (R.eyes || E.buf).old], [29, X.turn]].map(at) }); }
    let any = 0, n = 0; A.fill(0); A[48 * BIRD.max + 24 + 3] = 1.1 * w / 1080; BY.length = 0; for (let i = 0; i < R.bn; i++) { if (B[i].has) any = 1; const b = B[i], o = 48 * i, base = b.base || NOBASE; V.on[i] = 0; if (b.melt && i < BIRD.max) { const e = 24 * (BODY + i); A[e] = b.a || 0; A[e + 1] = b.b || 0; A[e + 2] = b.t || 0; for (let k = 0; k < 3; k++) A[e + 4 + k] = b.at[k]; any = 1; } if (!(b.count > 0) || i >= BIRD.max) continue; const px = b.at[0] + base[0], py = b.at[1] + base[1], pz = b.at[2] + base[2], mw = vp[3] * px + vp[7] * py + vp[11] * pz + vp[15]; if (mw < 0.03 && b.span < 3) continue;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, was = -1, over = false, seen = false; for (let q = b.first; q < b.first + b.count; q += 2) { const t = U[24 * q + 23]; if (t !== was) { was = t; for (let r = 0; r < 3; r++) { const e = r === 2 ? 3 : r; for (let k = 0; k < 4; k++) { const g = 12 * t + k; C9[4 * r + k] = vp[e] * T[g] + vp[4 + e] * T[g + 4] + vp[8 + e] * T[g + 8] + (k === 3 ? vp[e] * base[0] + vp[4 + e] * base[1] + vp[8 + e] * base[2] + vp[12 + e] : 0); } } } // (from the bird's own frame straight to the screen)
        const x = Y[6 * q], y = Y[6 * q + 1], z = Y[6 * q + 2], c0 = C9[8] * x + C9[9] * y + C9[10] * z + C9[11], cw = Math.max(0.03, c0), X2 = (C9[0] * x + C9[1] * y + C9[2] * z + C9[3]) / cw, Y2 = (C9[4] * x + C9[5] * y + C9[6] * z + C9[7]) / cw; if (X2 < x0) x0 = X2; if (X2 > x1) x1 = X2; if (Y2 < y0) y0 = Y2; if (Y2 > y1) y1 = Y2; if (c0 < 0.03) over = true; else seen = true; } if (!seen) continue;
      if (over) { x0 = y0 = -1.05; x1 = y1 = 1.05; } // build 279: a bird that reaches past the eye (the golden eagle, over the plane) can lie anywhere on the screen, so its picture is the whole screen (A[e + 7]). The places of its corners do not say where its faces cross the eye's plane, and the GPU's own aim (aimAt) moves its middle another way than its feet: its paper had a straight cut edge
      const mx = (vp[0] * px + vp[4] * py + vp[8] * pz + vp[12]) / mw, my = (vp[1] * px + vp[5] * py + vp[9] * pz + vp[13]) / mw, d = Math.hypot(px - c[32], py - c[33], pz - c[34]), sp = b.span * c[35] / d, k = w / 1080, edge = Math.max(1.5 * k, BIRD.ink * sp), rim = Math.max(3.2 * k, BIRD.rim * sp), soft = Math.max(3 * k, BIRD.soft * sp), fall = Math.max(3 * k, BIRD.fall * sp), pad = edge + 1.35 * rim + 2 * soft + fall + 2;
      x0 = Math.max(-1.05, x0 - 2 * pad / w); x1 = Math.min(1.05, x1 + 2 * pad / w); y0 = Math.max(-1.05, y0 - 2 * pad / h); y1 = Math.min(1.05, y1 + 2 * pad / h); if (x1 <= x0 || y1 <= y0) continue;
      const sx = 0.5 * (x1 - x0) * w, sy = 0.5 * (y1 - y0) * h, side = Math.max(sx, sy), z = 8 * i, most = b.many ? BIRD.wide : BIRD.px; V.on[i] = 1; any = 1; n++; BY.push(i); V.near[i] = mw < tail ? 1 : 0; TZ[z] = sx; TZ[z + 1] = sy; TZ[z + 2] = Math.min(2, side < 512 ? 512 / side : Math.min(1, most / side)); TZ[z + 3] = 1.2 * (edge + rim) + soft + 2; // a small one is drawn at twice its size on the screen, so its lines are smooth
      for (let q = 0; q < 2; q++) { const e = o + 24 * q; A[e] = b.a || 0; A[e + 1] = b.b || 0; A[e + 2] = b.t || 0; A[e + 3] = q * Math.max(1.1 * k, BIRD.line * sp); A[e + 4] = b.at[0]; A[e + 5] = b.at[1]; A[e + 6] = b.at[2]; A[e + 7] = over ? 1 : 0; A[e + 8] = over ? 0 : 0.5 * (x0 + x1) - mx; A[e + 9] = over ? 0 : 0.5 * (y0 + y1) - my; A[e + 10] = 0.5 * (x1 - x0); A[e + 11] = 0.5 * (y1 - y0);
        A[e + 16] = edge; A[e + 17] = edge + rim; A[e + 18] = soft; A[e + 19] = fall; A[e + 20] = sx; A[e + 21] = sy; A[e + 22] = sp; A[e + 23] = b.seed || 0; } for (let k = 0; k < 7; k++) A[24 * (BODY + i) + k] = A[o + k]; /* its own mesh, straight onto the screen (build 331) */ }
    if (V.w !== w || V.h !== h) { V.w = w; V.h = h; V.scr = V.scr || dev.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }); dev.queue.writeBuffer(V.scr, 0, new Float32Array([w / 1080, w, h, 0])); }
    const L = X.pages[v]; let P = null; BY.sort(byHeight); for (const p of L) if (birdPack(p.w, p.h, 1, n)) { P = p; break; } if (!P) { P = L[L.length - 1]; let s = 0.88; while (!birdPack(P.w, P.h, s, n)) s *= 0.88; } V.page = P; if (!P.bg) P.bg = dev.createBindGroup({ layout: X.bgl, entries: [[0, cam], [1, E.buf.pos], [2, E.buf.old]].map(at).concat([{ binding: 24, resource: P.pv }, { binding: 25, resource: X.sam }, { binding: 26, resource: X.noise.createView() }, { binding: 27, resource: X.sam2 }, { binding: 28, resource: P.d2 }, at([30, V.scr])]) }); if (!any) return;
    for (let i = 0; i < R.bn; i++) if (V.on[i]) { const q = 4 * i, t = 8 * i; for (let e = 48 * i; e < 48 * i + 48; e += 24) { A[e + 12] = TP[q] / P.w; A[e + 13] = TP[q + 1] / P.h; A[e + 14] = TP[q + 2] / P.w; A[e + 15] = TP[q + 3] / P.h; } for (let k = 0; k < 4; k++) DT[t + k] = TP[q + k]; DT[t + 4] = Math.min(FAR, Math.ceil(0.5 * TZ[t + 3] * TP[q + 2] / TZ[t]) + 1); }
    dev.queue.writeBuffer(X.vb('inst' + v, BA.byteLength), 0, A); if (!n) return;
    const p = enc.beginRenderPass(P.desc); p.setPipeline(X.cut); p.setBindGroup(0, V.cbg); p.setVertexBuffer(0, X.mesh); p.setVertexBuffer(1, X['inst' + v]); for (let i = 0; i < R.bn; i++) if (V.on[i]) { const t = 4 * i, b = B[i]; p.setViewport(TP[t], TP[t + 1], TP[t + 2], TP[t + 3], 0, 1); p.setScissorRect(TP[t], TP[t + 1], TP[t + 2], TP[t + 3]); p.draw(b.count, 2, b.first, 2 * i); } p.end();
    dev.queue.writeBuffer(X.vb('tile' + v, DT.byteLength), 0, DT, 0, 8 * Math.min(BIRD.max, R.bn)); for (let q = 0; q < 2; q++) { const e = enc.beginRenderPass(q ? P.far2 : P.far1); e.setPipeline(q ? X.far2 : X.far1); e.setBindGroup(0, q ? P.g2 : P.g1); e.setVertexBuffer(0, X['tile' + v]); for (let i = 0; i < R.bn; i++) if (V.on[i]) { const t = 4 * i, x = TP[t] / 2, y = TP[t + 1] / 2, m = Math.min(P.w / 2 - x, Math.ceil(TP[t + 2] / 2)), n2 = Math.min(P.h / 2 - y, Math.ceil(TP[t + 3] / 2)); e.setViewport(x, y, m, n2, 0, 1); e.setScissorRect(x, y, m, n2); e.draw(3, 1, 0, i); } e.end(); }
  }
  const FAR = 32; // draw.wgsl's own
  const NOBASE = [0, 0, 0];
  function birdPaint(R, pass, v) {
    const X = R.bird, V = X.view[v], K = X.strokes; if (!X.cut || !V.page) return; const bg = V.page.bg; pass.setBindGroup(0, bg); if (X['inst' + v]) { pass.setPipeline(X.lie); pass.setVertexBuffer(0, X['inst' + v]); for (let i = 0; i < R.bn; i++) if (V.on[i]) pass.draw(4, 1, 0, 2 * i); }
    let has = 0; for (let i = 0; i < R.bn; i++) { const b = R.blist[i]; if (b.has && b.has[1] && X['inst' + v]) { if (!has) { has = 1; pass.setPipeline(X.own); pass.setBindGroup(0, V.cbg); pass.setVertexBuffer(0, X.mesh); pass.setVertexBuffer(1, X['inst' + v]); } pass.draw(b.has[1], 2, b.has[0], 2 * BIRD.max); } } for (let i = 0; i < Math.min(BIRD.max, R.bn); i++) { const b = R.blist[i]; if (b.melt && b.melt[1] && X['inst' + v]) { if (!has) { has = 1; pass.setPipeline(X.own); pass.setBindGroup(0, V.cbg); pass.setVertexBuffer(0, X.mesh); pass.setVertexBuffer(1, X['inst' + v]); } pass.draw(b.melt[1], 1, b.melt[0], BODY + i); } } /* build 346: the shapes that turn into strokes are in our drawing already, so they have no paper round them */ if (has) pass.setBindGroup(0, bg);
    if (K.n) { pass.setPipeline(X.ink); pass.setVertexBuffer(0, X.ink9); pass.draw(4, K.n); } // the strokes after the paper, so a feather that turned shows in the gap that it left
    if (X['inst' + v]) { let on = false; for (let i = 0; i < R.bn; i++) if (V.on[i] && V.near[i]) { if (!on) { on = true; pass.setPipeline(X.card); pass.setBindGroup(0, bg); pass.setVertexBuffer(0, X['inst' + v]); } pass.draw(4, 1, 0, 2 * i); } if (on) { pass.setPipeline(X.shell); pass.setBindGroup(0, V.cbg); pass.setVertexBuffer(0, X.mesh); pass.setVertexBuffer(1, X['inst' + v]); for (let i = 0; i < R.bn; i++) if (V.on[i] && V.near[i]) { const b = R.blist[i]; pass.draw(b.count, 1, b.first, BODY + i); } } } // build 331: and the depth of the paper and of the bird on it, for the crew who draws next. Only for a bird that can stand before one of them
  }
  const UB = ['ubuf', 'ubuf1'], UN = ['un', 'un1'];
  function strokes(R, f32, n, v) { // the critters: their strokes for the draws from now on: n of 16 floats (draw.wgsl's vsU); 0: none. v: 1 for the small viewport's own (a figure is sorted for one eye, and its face's marks are left out where that eye sees its back); with none of its own the viewport takes the big picture's
    const b = UB[v || 0]; R[UN[v || 0]] = n; if (!(n > 0)) return; if (!R[b] || R[b].size < f32.byteLength) { if (R[b]) R[b].destroy(); R[b] = R.dev.createBuffer({ size: f32.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }); }
    R.dev.queue.writeBuffer(R[b], 0, f32, 0, n * 16);
  }
  function critters(R, pass, bg, v) { const i = v && R.un1 > 0 ? 1 : 0; if (!(R[UN[i]] > 0)) return; pass.setPipeline(R.upipe); pass.setBindGroup(0, bg); pass.setVertexBuffer(0, R[UB[i]]); pass.draw(6, R[UN[i]]); } // the critters' strokes in the view v (0 the big picture, 1 the small viewport)
  function crane(R, f32, n) { // build 214: the crane's lines for the draws from now on: n points of 4 floats (draw.wgsl's vsC), two a line; 0: none
    R.cn = n; if (!(n > 0)) return; if (!R.cbuf || R.cbuf.size < f32.byteLength) { if (R.cbuf) R.cbuf.destroy(); R.cbuf = R.dev.createBuffer({ size: f32.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }); }
    R.dev.queue.writeBuffer(R.cbuf, 0, f32, 0, n * 4);
  }
  function winMake(R) { // build 198: the bird camera's window (proc/pip.js): its own camera buffer and bind groups on this renderer's buffers and pipelines, and its own small picture and depth
    const dev = R.dev, U = GPUBufferUsage, E = R.E, cam = dev.createBuffer({ size: CAMF * 4, usage: U.UNIFORM | U.COPY_DST }), at = (e) => ({ binding: e[0], resource: { buffer: e[1] } });
    const P = { cam: cam, c: new Float32Array(CAMF), w: 0, h: 0, tex: null, dtex: null, src: { texture: null }, dst: { texture: null, origin: { x: 0, y: 0 } }, size: [0, 0], color: { view: null, clearValue: R.color.clearValue, loadOp: 'clear', storeOp: 'store' }, depthAtt: { view: null, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' } };
    P.desc = { colorAttachments: [P.color], depthStencilAttachment: P.depthAtt, timestampWrites: undefined };
    P.bg = dev.createBindGroup({ layout: R.bgl, entries: [[0, cam], [1, E.buf.pos], [2, E.buf.old], [3, E.buf.lnk], [4, E.buf.lne], [5, E.buf.trn], [6, E.buf.mrk], [8, E.buf.sqr]].map(at) });
    P.wbg = dev.createBindGroup({ layout: R.wbgl, entries: [at([0, cam]), { binding: 22, resource: R.sview }, { binding: 23, resource: R.ssam }] });
    if (R.nq) P.pbg = dev.createBindGroup({ layout: R.pbgl, entries: [[0, cam], [1, E.buf.pos], [2, E.buf.old], [6, E.buf.mrk], [8, E.buf.sqr], [9, E.buf.pap], [10, R.psd], [12, E.buf.rst]].map(at) });
    return P;
  }
  function win(R, enc, vp, eye, fn, rect, ts) { // build 198: the bird camera's window, after the frame's draw and with its numbers (the blend, the flaps, the floor's shift): its own view (vp, eye: proc/pip.js's), in a
    // picture of its own that lands on the screen at rect (canvas px: x, y from the top left, w, h). ts: its pass's timestamps, so the frame's GPU time counts it
    const P = R.win || (R.win = winMake(R)), dev = R.dev, w = rect.w, h = rect.h;
    if (P.w !== w || P.h !== h) {
      if (P.tex) { P.tex.destroy(); P.dtex.destroy(); }
      P.tex = dev.createTexture({ size: [w, h], format: R.fmt, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }); P.dtex = dev.createTexture({ size: [w, h], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT });
      P.color.view = P.tex.createView(); P.depthAtt.view = P.dtex.createView(); P.w = w; P.h = h; P.src.texture = P.tex; P.size[0] = w; P.size[1] = h;
    }
    const c = P.c; c.set(R.camData); for (let i = 0; i < 16; i++) c[i] = vp[i]; // the main view's numbers, with this view's own
    c[32] = eye[0]; c[33] = eye[1]; c[34] = eye[2]; c[35] = 0.5 * h / Math.tan(0.5 * eye[6]); c[78] = w; c[79] = h; c[65] = Math.max(0.7, 0.5 * c[65]); // (build 216: a thinner outline)
    dev.queue.writeBuffer(P.cam, 0, c);
    P.color.clearValue = R.dark ? NIGHT : DAY; P.desc.timestampWrites = ts;
    if (R.bn > 0) birdPics(R, enc, 1, vp, P.cam, c, w, h);
    paint(R, enc.beginRenderPass(P.desc), P.bg, P.wbg, P.pbg, 1);
    P.dst.texture = R.tex; P.dst.origin.x = rect.x; P.dst.origin.y = rect.y; enc.copyTextureToTexture(P.src, P.dst, P.size); // its descriptors made once (the perf spec: no allocation in the frame loop)
  }
  const TT = { size: 64, cells: 16, ring: 4, per: 2, fog: [180, 290], skirt: 3 }; // build 199: the valley's terrain round the plane (Claude's numbers): tiles 64 m a side at 4 m a cell, 4 tiles each way round
  // the eye's, at most 2 new tiles a frame (the nearest first), the fog to the sky from 180 m to 290 m, and each tile's skirt (m down), so tiles that meet show no crack
  function terrain(R) { // the tiles' pool: one vertex buffer of (2 ring + 1)^2 slots, each a tile's triangles and its skirt
    if (!R.terr) { const n = (2 * TT.ring + 1) * (2 * TT.ring + 1), vt = TT.cells * TT.cells * 6 + TT.cells * 24;
      R.terr = { vt: vt, slots: n, buf: R.dev.createBuffer({ size: n * vt * 36, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST }), key: new Array(n).fill(null), map: new Map(), want: [], tmp: new Float32Array(vt * 9), h: new Float64Array((TT.cells + 1) * (TT.cells + 1)), kd: new Uint8Array((TT.cells + 1) * (TT.cells + 1)), cx: NaN, cy: NaN, V: null, ready: true }; }
    return R.terr;
  }
  const VO = { z: 0, kind: 0, slope: 0 };
  function terrainUpdate(R, x, y) { // the tiles round the eye's (x, y): those out of the ring free their slots, and up to TT.per new ones a frame
    const T = terrain(R), V = FBF.world.valleyOf(R.E.W.Wd || R.E.W); if (T.V !== V) { T.V = V; T.map.clear(); T.key.fill(null); T.cx = NaN; } // a new valley (the world's scale): every tile again
    const cx = Math.floor(x / TT.size), cy = Math.floor(y / TT.size), r = TT.ring;
    if (cx !== T.cx || cy !== T.cy) { T.cx = cx; T.cy = cy; T.want.length = 0;
      for (let i = 0; i < T.slots; i++) { const k = T.key[i]; if (k === null) continue; const tx = Math.floor(k / 65536) - 32768, ty = (k % 65536) - 32768; if (Math.abs(tx - cx) > r || Math.abs(ty - cy) > r) { T.map.delete(k); T.key[i] = null; } }
      for (let ty = cy - r; ty <= cy + r; ty++) for (let tx = cx - r; tx <= cx + r; tx++) { const k = (tx + 32768) * 65536 + (ty + 32768); if (!T.map.has(k)) T.want.push(k); }
      T.want.sort((a, b) => dist(a) - dist(b)); function dist(k) { const tx = Math.floor(k / 65536) - 32768 - cx, ty = (k % 65536) - 32768 - cy; return tx * tx + ty * ty; }
    }
    for (let m = 0; m < TT.per && T.want.length; m++) { const k = T.want.shift(); let slot = T.key.indexOf(null); if (slot < 0) break; tile(R, T, V, k, slot); }
  }
  function tile(R, T, V, k, slot) { // one tile: the valley's heights and kinds at its corners, its triangles lit by their faces, and a skirt down each side
    const n = TT.cells, n1 = n + 1, d = TT.size / n, tx = Math.floor(k / 65536) - 32768, ty = (k % 65536) - 32768, x0 = tx * TT.size, y0 = ty * TT.size, o = T.tmp, H = T.h, K = T.kd; let q = 0;
    for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const r = FBF.valley.height(V, x0 + i * d, y0 + j * d, VO); H[j * n1 + i] = r.z; K[j * n1 + i] = r.kind; }
    const put = (x, y, z, nx, ny, nz, c) => { o[q++] = x; o[q++] = y; o[q++] = z; o[q++] = nx; o[q++] = ny; o[q++] = nz; o[q++] = c[0]; o[q++] = c[1]; o[q++] = c[2]; };
    const corner = (i, j) => [x0 + i * d, y0 + j * d, H[j * n1 + i]];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let t = 0; t < 2; t++) { // as the mesh's cells: split along the diagonal from (i, j) to (i + 1, j + 1)
      const a = corner(i, j), b = t ? corner(i + 1, j + 1) : corner(i + 1, j), c = t ? corner(i, j + 1) : corner(i + 1, j + 1);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const col = kindColor(K[j * n1 + i]); put(a[0], a[1], a[2], nx, ny, nz, col); put(b[0], b[1], b[2], nx, ny, nz, col); put(c[0], c[1], c[2], nx, ny, nz, col);
    }
    const wall = (i0, j0, i1, j1, nx, ny) => { const a = corner(i0, j0), b = corner(i1, j1), c = kindColor(K[j0 * n1 + i0]); put(a[0], a[1], a[2], nx, ny, 0, c); put(b[0], b[1], b[2], nx, ny, 0, c); put(b[0], b[1], b[2] - TT.skirt, nx, ny, 0, c); put(a[0], a[1], a[2], nx, ny, 0, c); put(b[0], b[1], b[2] - TT.skirt, nx, ny, 0, c); put(a[0], a[1], a[2] - TT.skirt, nx, ny, 0, c); };
    for (let i = 0; i < n; i++) { wall(i, 0, i + 1, 0, 0, -1); wall(i, n, i + 1, n, 0, 1); wall(0, i, 0, i + 1, -1, 0); wall(n, i, n, i + 1, 1, 0); }
    R.dev.queue.writeBuffer(T.buf, slot * T.vt * 36, o); T.key[slot] = k; T.map.set(k, slot);
  }
  function floorAt(R, fn, x, y) { // build 198: the drawn floor's height under (x, y): the ground (its mesh), moved as the floor's picture follows a cruise (draw's c[36] to c[38])
    const W = R.E.W; if (!W) return -Infinity; const c = R.camData;
    return FBF.world.heightAt(W, x - c[36], y - c[37]) + c[38];
  }
  function shows(R, enc, stamp, desc, piece) { // build 150: what shows, after a draw and with that draw's view (the camera's buffer as draw wrote it). stamp: the step that the frame shows. desc: the pass's descriptor with its timestamps, or none.
    // piece (build 153): the piece that this frame looks at, its label plus 1, or 0 or nothing for none. The answer lies in R.vout once the commands ran. Returns false when the structure has no paper squares
    if (!R.nq || R.base) return false;
    const u = R.vuData; u[0] = stamp; u[1] = FBF.LEAVE.grace; u[2] = R.nq; u[3] = R.E.n; u[4] = piece | 0; u[5] = R.gone0; u[6] = 0; u[7] = 0; R.dev.queue.writeBuffer(R.vu, 0, u);
    const cp = enc.beginComputePass(desc); cp.setPipeline(R.vsPipe); cp.setBindGroup(0, R.vbg); cp.dispatchWorkgroups(Math.ceil(R.nq / 64)); cp.setPipeline(R.vrPipe); cp.setBindGroup(0, R.vrbg); cp.dispatchWorkgroups(1); // each kernel with its own bind group (spec 14.4)
    cp.setPipeline(R.vjPipe); cp.setBindGroup(0, R.vjbg); cp.dispatchWorkgroups(Math.ceil(R.E.n / 64)); cp.setPipeline(R.vpPipe); cp.setBindGroup(0, R.vpbg); cp.dispatchWorkgroups(1); cp.end(); // build 153: the joints, then the piece that the frame looks at
    return true;
  }
  function forget(R) { R.hn = 0; R.cn = 0; R.bn = 0; R.un = 0; R.un1 = 0; /* build 213: no ghosts; build 214: no crane */ // build 153: the view's history starts again (vis and visj all zeros), when the flight goes to another step: a new flight, or a snapshot's way back. So no time off the screen counts across that jump
    if (!R.nq || R.base) return;
    R.dev.queue.writeBuffer(R.vis, 0, R.zero, 0, 2 * R.nq); R.dev.queue.writeBuffer(R.visj, 0, R.zero, 0, Math.ceil(R.E.n / 4) * 4);
  }
  function destroy(R) { for (const i of [0, 1]) if (R[UB[i]]) { R[UB[i]].destroy(); R[UB[i]] = null; R[UN[i]] = 0; } if (R.bird && !R.base) { const X = R.bird; for (const t of X.tex) t.destroy(); for (const o of [X, ...X.view]) for (const k in o) if (o[k] && typeof o[k].destroy === 'function' && !o[k].createBuffer) o[k].destroy(); X.view = [{}, {}]; R.bn = 0; } /* build 267: its own buffers and textures, whatever their names. Up to build 265 a list of names held one that was no buffer, so once a bird was on the screen no other plane could be planted: the accept test stopped at its first step */ if (R.whbuf) { R.whbuf.destroy(); R.whbuf = null; R.whn = 0; } if (R.stex) { R.stex.destroy(); R.sms.destroy(); R.stex = null; } if (R.aimu) { R.aimu.destroy(); R.anc.destroy(); } if (R.terr) { R.terr.buf.destroy(); R.terr = null; } if (R.win) { R.win.cam.destroy(); if (R.win.tex) { R.win.tex.destroy(); R.win.dtex.destroy(); } R.win = null; } R.cam.destroy(); R.wbuf.destroy(); R.lbuf.destroy(); if (R.hbuf) R.hbuf.destroy(); if (R.cbuf) R.cbuf.destroy(); if (R.psd) R.psd.destroy(); if (R.vis) { R.vis.destroy(); R.vout.destroy(); R.vu.destroy(); R.visj.destroy(); } if (R.depth) R.depth.destroy(); R.w = 0; R.h = 0; }
  function facts(R) { // build 232: what one picture holds, for the options' Graphics tab (proc/perf.js)
    const T = R.terr; let v = R.valley ? R.gp + R.wn - R.gn : R.wn; if (R.valley && T && T.ready) for (let i = 0; i < T.slots; i++) if (T.key[i] !== null) v += T.vt;
    return { sticks: R.E.nS, squares: R.paper ? R.nq : 0, tris: v / 3, depth: '24-bit depth', samples: 1, shade: R.stex || R.base ? SHADE.size : 0, shadeSamples: 4 };
  }
  return { create: create, ready: ready, facts: facts, resize: resize, draw: draw, stage: stage, birdPaint: birdPaint, birdPics: birdPics, shade: shade, SHADE: SHADE, LAMP: LAMP, lamp: lamp, sky: sky, nightOf: nightOf, turned: turned, SKY: SKY, SKY0: SKY0, ghosts: ghosts, wheels: wheels, strokes: strokes, critters: critters, crane: crane, birds: birds, window: win, floorAt: floorAt, ground: ground, world: world, TT: TT, shows: shows, forget: forget, destroy: destroy, sides: sides, CAMF: CAMF };
})();
