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
    const dev = split(await adapter.requestDevice({ requiredFeatures: features })); // the default limits: a step's kernel binds 8 storage buffers at most, the renderer 5
    const out = { err: '', n: 0, at: -1e9, say: '' }; dev.addEventListener('uncapturederror', function (e) { const m = String(e.error && e.error.message || e.error).slice(0, 300), t = performance.now(); out.n++; if (!out.err) out.err = m; if (t - out.at > STAYS) out.say = m; out.at = t; }); // build 254: the first GPU error, for the reports. Build 338: how many there were, when the newest one came, and the first one of its row (say), for the status line (proc/main.js's health)
    const ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device: dev, format: fmt, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_DST | (copy ? GPUTextureUsage.COPY_SRC : 0) }); // COPY_DST (build 198): the bird camera's window lands on the screen as a copy of its own picture
    const info = adapter.info || {};
    return Object.assign(out, { adapter: adapter, dev: dev, ctx: ctx, fmt: fmt, ts: features.length > 0, name: [info.vendor, info.architecture, info.description].filter(Boolean).join(' ') || 'unknown GPU' });
  }
  const LONG = 8000; // characters: a shorter text stays whole (Claude's number)
  function split(dev) { // build 415: each pipeline of this device gets a shader module of its own, with its entry point's own text and no more. The step's kernels stand in one text of 0.38 million characters and the painter's in one of 0.34. A browser works through the whole of such a text again for each pipeline that it makes from it: here 0.1 to 0.18 s for each of 360 pipelines. And it keeps what it worked out by the whole text, so one changed kernel in a new build made it do all of them again
    // The callers go on as before: a module is a stand-in with its text, and the real ones are made when a pipeline asks for an entry point
    const real = dev.createShaderModule.bind(dev), whole = new WeakMap();
    dev.createShaderModule = (d) => { if (d.code.length < LONG) return real(d); const m = { label: d.label || '', getCompilationInfo: () => W.all().getCompilationInfo() }, got = new Map(); let text = null, all = null; const W = { all: () => all || (all = real(d)), at: (e) => { if (!got.has(e)) { if (!text) text = own(d.code); const t = e ? text(e) : ''; got.set(e, t ? { m: real({ label: m.label + ' ' + e, code: t }), t: t } : { m: W.all(), t: d.code }); } return got.get(e); } }; whole.set(m, W); return m; };
    const part = (s) => { const W = s && whole.get(s.module); if (!W) return s; const q = W.at(s.entryPoint), o = Object.assign({}, s, { module: q.m }); if (s.constants) { o.constants = {}; for (const k in s.constants) if (new RegExp('\\boverride\\s+' + k + '\\b').test(q.t)) o.constants[k] = s.constants[k]; } return o; }; // (a constant that the entry point does not read is not in its text, and the browser refuses it)
    for (const k of ['createComputePipelineAsync', 'createRenderPipelineAsync', 'createComputePipeline', 'createRenderPipeline']) { const make = dev[k].bind(dev); dev[k] = (d) => { const o = Object.assign({}, d); for (const s of ['compute', 'vertex', 'fragment']) if (d[s]) o[s] = part(d[s]); return make(o); }; }
    return dev;
  }
  function calm(dev) { // build 399: the game stands ready behind the dart (proc/main.js's stand), and the dart must not feel it. So this device makes no pipeline until it is told how many it may make at a time: the function that comes back tells it. Infinity ends the calm, and what waits goes at once
    const wait = [], make = {}, names = ['createComputePipelineAsync', 'createRenderPipelineAsync']; let most = 0, busy = 0;
    const next = () => { while (wait.length && busy < most) { const w = wait.shift(), end = (f) => (r) => { busy--; next(); f(r); }; busy++; make[w.k].call(dev, w.d).then(end(w.ok), end(w.no)); } };
    for (const k of names) { make[k] = dev[k]; dev[k] = (d) => new Promise((ok, no) => { wait.push({ k: k, d: d, ok: ok, no: no }); next(); }); }
    return (n) => { most = n; if (n === Infinity) for (const k of names) dev[k] = make[k].bind(dev); next(); };
  }
  function own(code) { // build 415: from a whole shader text, a function that gives an entry point's own text: it, with all that it calls and reads, in the order of the whole text and with no comments. proc/proof.js tells by it which kernels two steps share (up to build 414 with a copy of its own), and test/facts.js times it
    const c = code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' '), M = new Map(), W = new Map(); let d = 0, from = 0; // M: the declarations by their names
    for (let i = 0; i < c.length; i++) { const h = c.charCodeAt(i); if (h === 123) d++; else if (h === 125) d--; if (d === 0 && (h === 59 || h === 125)) { const q = c.slice(from, i + 1).trim(), m = /(?:^|\s)(?:fn|struct|const|override|alias)\s+(\w+)|(?:^|\s)var(?:<[^>]*>)?\s+(\w+)/.exec(q); from = i + 1; if (m) M.set(m[1] || m[2], q.replace(/\s+/g, ' ')); } }
    const words = (k) => { if (!W.has(k)) W.set(k, [...new Set(M.get(k).match(/\b[A-Za-z_]\w*/g))].filter((w) => w !== k && M.has(w))); return W.get(k); };
    return (k) => { if (!M.has(k)) return ''; const todo = [k], seen = new Set(todo); while (todo.length) for (const w of words(todo.pop())) if (!seen.has(w)) { seen.add(w); todo.push(w); } return [...M.keys()].filter((n) => seen.has(n)).map((n) => M.get(n)).join('\n'); };
  }
  return { open: open, calm: calm, split: split, own: own, STAYS: STAYS };
})();
