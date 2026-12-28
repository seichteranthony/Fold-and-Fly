// One of the accept test's flights alone, in headless Chrome on the software GPU, with the whole plane as the accept test flies it. Usage: [PLANE='one prop'] [SCREEN=90x160] node tools/page_flight.js PAGE part|levels|leaves|valley|throws|wind|start|crane|long ['{"CAP":700,...}']
// crane (build 214; build 213's float is a part of it): the start plane on its back on the road with its legs off: the spider's crane turns it over, the float lifts it, she builds the legs again and packs the crane ('{"stepMs":1000}')
// long (build 223): the super build and its long wing in a cruise. '{"press":0.1,"hold":0.1,"limit":1.2,"stepMs":1000}': a short start of it for the lab's software GPU (its line says WRONG then, since the wing is not whole yet)
// start (build 202): the game's start on the road under the tree: 1 s at rest, then 6 s at full lever ('{"stepMs":1000}' on the software GPU)
// wind (build 200): the super wind's line, with '{"press":40,"again":100,"end":220,"fill":false,"stepMs":1000}' its steps after the cruise's start for a lab's run on the software GPU (fill false: no wait for 200%)
// throws (build 200): the accept test's throws on the game's plane, whole: '{"first":1,"count":2,"stepMs":1000}' runs the throws from index first up to count (throw 2 alone: the solid throw at
// 5 m/s), with stepMs the software GPU's time a slot for their limits (about a second for the whole plane). Its lines, and the plane as it stands after each
// valley (builds 199 and 200): the game's start plane down the valley into its ground, its rest, the hamster's wind there, a take-off and the restart, as the accept test flies it, with
// '{"h":0.6,"rest":0.5,"go":2}' a lower start and shorter times for the lab (the software GPU takes about a second a slot)
// A lab's check of a flight that changed, where the whole accept test takes half an hour here. The part's flight takes a lab's own numbers (test/accept.js's partFlight: CUT, STOP, S1, T0, RUN, CAP, GROW).
'use strict';
const path = require('path'), { open } = require(path.join(__dirname, '..', 'test', 'browser.js'));
async function main() {
  const file = process.argv[2], which = process.argv[3] || 'part', lab = process.argv[4] ? JSON.parse(process.argv[4]) : null, t0 = Date.now(), SC = (process.env.SCREEN || '360x640').split('x').map(Number), B = await open(file, { width: SC[0], height: SC[1] });
  const r = await B.page.evaluate(async (a) => {
    const M = FBF.main.internals, G = M.G; G.testing = true; G.run = false; await M.idle(); const game = a.which === 'valley' || a.which === 'wind' || a.which === 'start' || a.which === 'crane' || a.which === 'super'; await M.plant(game ? M.GAME : a.plane || M.WHOLE); if (!game) await M.regrow(false); if (game) G.C.real = 1; // the valley's flight at real time, as the accept test's flights // build 205: the checks of a whole plane fly the game's plane in its last form (or the plane named), as the accept test does
    let out; try { out = a.which === 'super' ? await FBF.accept.superFlight(G, M, [], a.lab && a.lab.stepMs || 0, a.lab) : a.which === 'start' ? await FBF.accept.parts.startFlight(G, M, [], a.lab && a.lab.stepMs || 0) : a.which === 'crane' ? await FBF.accept.parts.craneFlight(G, M, [], a.lab && a.lab.stepMs || 0) : a.which === 'wind' ? await FBF.accept.parts.windFlight(G, M, [], a.lab && a.lab.stepMs || 0, a.lab) : a.which === 'throws' ? await (async () => { const det = [], o = await FBF.accept.throws(G, M, det, a.lab && a.lab.stepMs || 0, a.lab && a.lab.count || 1, a.lab && a.lab.first || 0); return { ok: o.stands !== false, line: det.join(' | ') }; })() : a.which === 'valley' ? await FBF.accept.parts.valleyFlight(G, M, [], 0, a.lab && a.lab.h, a.lab) : a.which === 'part' ? await FBF.accept.partFlight(G, M, 900, a.lab) : a.which === 'lattice' ? await FBF.accept.latticeFlight(G, M, 900) : await FBF.accept.leavesFlight(G, M, 900); } catch (e) { out = { ok: false, line: 'ERROR ' + (e && e.stack || e) }; }
    G.run = false; await M.idle(); await M.plant(M.GAME); G.C.paused = false; G.testing = false; G.C.real = 0; G.run = true;
    return { ok: out.ok, line: out.line };
  }, { which: which, lab: lab, plane: process.env.PLANE || null });
  console.log(r.line.split(' | ').join('\n  | ')); console.log('page errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none')); console.log((r.ok ? 'RIGHT' : 'WRONG') + ' after ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  await B.browser.close();
}
main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
