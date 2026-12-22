// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b206', title: 'A setting for the part limits: with them off, sticks and paper are free, the spider waits for no bands, and each engine brings the bands of endless flight', date: '2026-12-22' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
