// The unit tests of the calm GPU behind the dart (build 399; proc/gpu.js's calm). test/unit.js runs them, and the file runs alone too: node test/unit_calm.js
module.exports = function (F, say) {
  if (!F.gpu) require('../proc/gpu.js');
  const made = [], make = function (d) { const j = { d: d, own: this }; j.then = (ok, no) => { j.ok = ok; j.no = no; }; made.push(j); return j; }, dev = Object.create({ createComputePipelineAsync: make, createRenderPipelineAsync: make }), names = () => made.map((j) => j.d).join('');
  const go = F.gpu.calm(dev), got = []; for (const c of 'abcdef') (c < 'd' ? dev.createComputePipelineAsync(c) : dev.createRenderPipelineAsync(c)).then((p) => got.push(p), () => {}); const a = names(); go(2); const b = names(); made[0].ok('A'); const c = names(); made[1].no('B'); const d = names(); go(Infinity); const e = names(); dev.createComputePipelineAsync('g'); const f = names();
  say('behind the dart the game\'s GPU makes no pipeline until it is told, then as many at a time as it is told, also after a fault, and at the tree all that wait and each new one at once (build 399)', [a, b, c, d, e, f].join() === ',ab,abc,abcd,abcdef,abcdefg' && made.every((j) => j.own === dev), [a, b, c, d, e, f].join());
};
if (require.main === module) { let bad = 0; globalThis.FBF = {}; module.exports(globalThis.FBF, (n, good, note) => { if (!good) bad++; console.log((good ? 'ok   ' : 'FAIL ') + n + (note ? ' | ' + note : '')); }); process.exit(bad ? 1 : 0); }
