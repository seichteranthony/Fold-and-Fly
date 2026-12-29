// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b302', title: 'Two engines more in one move', date: '2026-12-29' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
