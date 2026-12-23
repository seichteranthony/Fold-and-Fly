// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b210', title: 'The new fuselages: one or two in the middle with their wheels, engines on booms close to the wing, and a tail that hangs from pylons, with its paper on top', date: '2026-12-23' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
